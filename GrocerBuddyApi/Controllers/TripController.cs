using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrocerBuddyApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TripController(ApplicationDbContext context) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetOpenTrips(CancellationToken cancellationToken)
    {
        var trips = await context.Trips
            .AsNoTracking()
            .Include(t => t.Town)
            .Include(t => t.Supplier)
                .ThenInclude(u => u.Profile)
                    .ThenInclude(p => p.Town)
            .Include(t => t.Orders)
                .ThenInclude(o => o.Products)
            .Where(t => t.Status == TripStatus.Open || t.Status == TripStatus.Pending)
            .OrderBy(t => t.TripStartDate)
            .ToListAsync(cancellationToken);

        var responses = trips.Select(t =>
        {
            var supplier = t.Supplier;
            var displayName = !string.IsNullOrWhiteSpace(supplier?.Profile?.DisplayName)
                ? supplier!.Profile!.DisplayName
                : supplier is null
                    ? "Buddy"
                    : $"{supplier.FirstName} {supplier.LastName}".Trim();

            string location;
            if (!string.IsNullOrWhiteSpace(t.Town?.TownName))
            {
                location = t.Town!.TownName;
            }
            else if (!string.IsNullOrWhiteSpace(supplier?.Profile?.Town?.TownName))
            {
                location = supplier!.Profile!.Town!.TownName;
            }
            else if (!string.IsNullOrWhiteSpace(supplier?.City))
            {
                location = supplier!.City!.Trim();
            }
            else
            {
                location = "Unknown";
            }

            var (usedSmall, usedMedium, usedLarge) = TallyAcceptedOrders(t.Orders);
            var capacity = t.Capacity ?? new TripCapacity();
            var remainingSmall = Math.Max(0, capacity.SmallCapacity - usedSmall);
            var remainingMedium = Math.Max(0, capacity.MediumCapacity - usedMedium);
            var remainingLarge = Math.Max(0, capacity.LargeCapacity - usedLarge);

            return new TripListItemResponse
            {
                Id = t.TripId,
                BuddyName = displayName,
                Location = location,
                Status = t.Status.ToString(),
                DepartureUtc = t.TripStartDate,
                RemainingSmall = remainingSmall,
                RemainingMedium = remainingMedium,
                RemainingLarge = remainingLarge
            };
        }).ToList();

        return Ok(responses);
    }

    [HttpPost("{id:int}/accept")]
    public async Task<IActionResult> Accept(int id, [FromBody] AcceptTripRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }
        if (request.Products is null || request.Products.Count == 0)
        {
            return BadRequest("At least one product is required.");
        }

        var trip = await context.Trips
            .Include(t => t.Orders)
                .ThenInclude(o => o.Products)
            .FirstOrDefaultAsync(t => t.TripId == id, cancellationToken);

        if (trip is null)
        {
            return NotFound();
        }

        var requester = await context.Users.FirstOrDefaultAsync(u => u.Id == request.RequesterId, cancellationToken);
        if (requester is null)
        {
            return BadRequest("Requester not found.");
        }

        var requesterOrders = trip.Orders.Where(o => o.RequesterId == requester.Id).ToList();
        var existingPending = requesterOrders.FirstOrDefault(o => o.Status == OrderStatus.Pending);
        var duplicatePendings = requesterOrders.Where(o => o.Status == OrderStatus.Pending && existingPending != null && o.OrderId != existingPending.OrderId).ToList();
        if (duplicatePendings.Count > 0)
        {
            foreach (var dup in duplicatePendings)
            {
                context.Products.RemoveRange(dup.Products);
            }
            context.Orders.RemoveRange(duplicatePendings);
        }

        var (usedSmall, usedMedium, usedLarge) = TallyAcceptedOrders(trip.Orders);

        var capSmall = trip.Capacity?.SmallCapacity ?? 0;
        var capMedium = trip.Capacity?.MediumCapacity ?? 0;
        var capLarge = trip.Capacity?.LargeCapacity ?? 0;

        var remainingSmall = Math.Max(0, capSmall - usedSmall);
        var remainingMedium = Math.Max(0, capMedium - usedMedium);
        var remainingLarge = Math.Max(0, capLarge - usedLarge);

        int incomingSmall = 0, incomingMedium = 0, incomingLarge = 0;

        foreach (var product in request.Products)
        {
            if (string.IsNullOrWhiteSpace(product.Name))
            {
                return BadRequest("Product name is required.");
            }

            if (product.Quantity <= 0)
            {
                return BadRequest("Quantity must be at least 1.");
            }

            switch (product.Category)
            {
                case ProductCategory.Small:
                    incomingSmall += product.Quantity;
                    break;
                case ProductCategory.Medium:
                    incomingMedium += product.Quantity;
                    break;
                case ProductCategory.Large:
                    incomingLarge += product.Quantity;
                    break;
                default:
                    return BadRequest("Invalid product category.");
            }
        }

        if (incomingSmall > remainingSmall || incomingMedium > remainingMedium || incomingLarge > remainingLarge)
        {
            return BadRequest("Requested quantities exceed the Buddy's available capacity.");
        }

        var order = existingPending ?? new OrderModel { RequesterId = requester.Id, Requester = requester, Trip = trip, TownModelId = trip.TownModelId, Status = OrderStatus.Pending };

        if (existingPending is not null)
        {
            context.Products.RemoveRange(existingPending.Products);
            existingPending.Products.Clear();
        }

        order.Trip = trip;
        order.TownModelId = trip.TownModelId;
        order.Status = OrderStatus.Pending;
        order.Products = request.Products.Select(p => new ProductModel
        {
            Name = p.Name.Trim(),
            Description = string.IsNullOrWhiteSpace(p.Description) ? null : p.Description.Trim(),
            Category = p.Category,
            Quantity = p.Quantity
        }).ToList();

        if (existingPending is null)
        {
            context.Orders.Add(order);
        }

        trip.Status = TripStatus.Pending;
        context.Trips.Update(trip);

        await context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            orderId = order.OrderId,
            tripId = trip.TripId,
            status = "Pending"
        });
    }

    [HttpGet("{id:int}/pending")]
    public async Task<IActionResult> GetPendingOrder(int id, [FromQuery] int requesterId, CancellationToken cancellationToken)
    {
        if (requesterId <= 0)
        {
            return BadRequest("RequesterId is required.");
        }

        var order = await context.Orders
            .AsNoTracking()
            .Include(o => o.Products)
            .Include(o => o.Trip)
            .FirstOrDefaultAsync(o => o.Trip != null && o.Trip.TripId == id && o.Requester.Id == requesterId && o.Status == OrderStatus.Pending, cancellationToken);

        if (order is null)
        {
            return NoContent();
        }

        var response = new PendingOrderResponse
        {
            OrderId = order.OrderId,
            TripId = id,
            RequesterId = requesterId,
            Products = order.Products.Select(p => new PendingOrderProduct
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Category = p.Category,
                Quantity = p.Quantity
            }).ToList()
        };

        return Ok(response);
    }

    [HttpPut("{id:int}/pending")]
    public async Task<IActionResult> UpsertPendingOrder(int id, [FromBody] AcceptTripRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var trip = await context.Trips
            .Include(t => t.Orders)
                .ThenInclude(o => o.Products)
            .FirstOrDefaultAsync(t => t.TripId == id, cancellationToken);

        if (trip is null)
        {
            return NotFound();
        }

        var requester = await context.Users.FirstOrDefaultAsync(u => u.Id == request.RequesterId, cancellationToken);
        if (requester is null)
        {
            return BadRequest("Requester not found.");
        }

        var requesterOrders = trip.Orders.Where(o => o.RequesterId == requester.Id).ToList();
        var existingPending = requesterOrders.FirstOrDefault(o => o.Status == OrderStatus.Pending);
        var duplicatePendings = requesterOrders.Where(o => o.Status == OrderStatus.Pending && existingPending != null && o.OrderId != existingPending.OrderId).ToList();
        if (duplicatePendings.Count > 0)
        {
            foreach (var dup in duplicatePendings)
            {
                context.Products.RemoveRange(dup.Products);
            }
            context.Orders.RemoveRange(duplicatePendings);
        }

        if (request.Products is null || request.Products.Count == 0)
        {
            if (existingPending is not null)
            {
                context.Products.RemoveRange(existingPending.Products);
                context.Orders.Remove(existingPending);
                await context.SaveChangesAsync(cancellationToken);
            }
            return NoContent();
        }

        var (usedSmall, usedMedium, usedLarge) = TallyAcceptedOrders(trip.Orders);

        var capSmall = trip.Capacity?.SmallCapacity ?? 0;
        var capMedium = trip.Capacity?.MediumCapacity ?? 0;
        var capLarge = trip.Capacity?.LargeCapacity ?? 0;

        var remainingSmall = Math.Max(0, capSmall - usedSmall);
        var remainingMedium = Math.Max(0, capMedium - usedMedium);
        var remainingLarge = Math.Max(0, capLarge - usedLarge);

        int incomingSmall = 0, incomingMedium = 0, incomingLarge = 0;

        foreach (var product in request.Products)
        {
            if (string.IsNullOrWhiteSpace(product.Name))
            {
                return BadRequest("Product name is required.");
            }

            if (product.Quantity <= 0)
            {
                return BadRequest("Quantity must be at least 1.");
            }

            switch (product.Category)
            {
                case ProductCategory.Small:
                    incomingSmall += product.Quantity;
                    break;
                case ProductCategory.Medium:
                    incomingMedium += product.Quantity;
                    break;
                case ProductCategory.Large:
                    incomingLarge += product.Quantity;
                    break;
                default:
                    return BadRequest("Invalid product category.");
            }
        }

        if (incomingSmall > remainingSmall || incomingMedium > remainingMedium || incomingLarge > remainingLarge)
        {
            return BadRequest("Requested quantities exceed the Buddy's available capacity.");
        }

        var targetOrder = existingPending ?? new OrderModel { RequesterId = requester.Id, Requester = requester, Trip = trip, TownModelId = trip.TownModelId, Status = OrderStatus.Pending };

        if (existingPending is not null)
        {
            context.Products.RemoveRange(existingPending.Products);
            existingPending.Products.Clear();
        }

        targetOrder.Trip = trip;
        targetOrder.TownModelId = trip.TownModelId;
        targetOrder.Status = OrderStatus.Pending;
        targetOrder.Products = request.Products.Select(p => new ProductModel
        {
            Name = p.Name.Trim(),
            Description = string.IsNullOrWhiteSpace(p.Description) ? null : p.Description.Trim(),
            Category = p.Category,
            Quantity = p.Quantity
        }).ToList();

        if (existingPending is null)
        {
            context.Orders.Add(targetOrder);
        }

        await context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            orderId = targetOrder.OrderId,
            tripId = trip.TripId,
            status = targetOrder.Status.ToString()
        });
    }

    private static (int small, int medium, int large) TallyAcceptedOrders(IEnumerable<OrderModel> orders)
    {
        var small = 0;
        var medium = 0;
        var large = 0;

        foreach (var order in orders)
        {
            if (order.Status != OrderStatus.Accepted)
            {
                continue;
            }

            foreach (var product in order.Products)
            {
                switch (product.Category)
                {
                    case ProductCategory.Small:
                        small += product.Quantity;
                        break;
                    case ProductCategory.Medium:
                        medium += product.Quantity;
                        break;
                    case ProductCategory.Large:
                        large += product.Quantity;
                        break;
                }
            }
        }
        return (small, medium, large);
    }

    [HttpPost("create")]
    public async Task<IActionResult> PostTrip([FromBody] TripModel trip, CancellationToken cancellationToken)
    {
        if (trip is null)
            return BadRequest(new { message = "request body is required" });

        var town = await context.TownModel.FindAsync(new object?[] { trip.TownModelId }, cancellationToken);
        if (town == null)
        {
            return BadRequest("Town not found.");
        }
        trip.Town = town;  

        var supplier = await context.Users.FindAsync(new object?[] { trip.SupplierId }, cancellationToken);
        if (supplier == null)
        {
            return BadRequest("Supplier not found.");
        }
        trip.Supplier = supplier;

        context.Trips.Add(trip);

        await context.SaveChangesAsync();

        return StatusCode(201, new 
        {
            message = "Trip created successfully", 
            tripId = trip.TripId 
        });
    }

    // endpoint for fetching supplier specific trips
    [HttpGet("supplier/{supplierId:int}")]
    public async Task<IActionResult> GetTripsBySupplier(int supplierId, CancellationToken cancellationToken)
    {
        // var trips = await context.Trips
        //     .AsNoTracking()
        //     .Where(t => t.SupplierId == supplierId)
        //     .Include(t => t.Orders.Where(o => o.Status == OrderStatus.Accepted)) 
        //         // 2. Also include the products inside those orders
        //         .ThenInclude(o => o.Products)
        //     .OrderBy(t => t.TripStartDate)
        //     .ToListAsync(cancellationToken);

        // return Ok(trips);
        var trips = await context.Trips
        .AsNoTracking()
        .Where(t => t.SupplierId == supplierId)
        .OrderBy(t => t.TripStartDate)
        .Select(t => new 
        {
            t.TripId,
            t.Status,
            t.TripStartDate,
            t.TripOffsetDate,
            t.Capacity,
            t.Supermarket,
            t.TownModelId,
            // Manually select only the Accepted orders to avoid fetching the whole tree
            Orders = t.Orders
                .Where(o => o.Status == OrderStatus.Accepted)
                .Select(o => new 
                {
                    o.OrderId,
                    o.Status,
                    // Flatten the Requester object to avoid cycles
                    Requester = new 
                    {
                        o.Requester.Id,
                        FullName = $"{o.Requester.FirstName} {o.Requester.LastName}",
                        o.Requester.AddressLine1,
                        o.Requester.City
                    },
                    // Project products into a simple list without the 'Order' reference
                    Products = o.Products.Select(p => new 
                    {
                        p.Id,
                        p.Name,
                        p.Description,
                        p.Category,
                        p.Quantity
                    }),
                    TownId = o.TownModelId
                })
        }).ToListAsync(cancellationToken);

        return Ok(trips);
    }
}
