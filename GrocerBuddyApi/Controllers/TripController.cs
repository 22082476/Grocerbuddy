using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Services;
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
                .ThenInclude(u => u!.Profile)
                    .ThenInclude(p => p!.Town)
            .Include(t => t.Orders)
                .ThenInclude(o => o.Products)
            .Where(t => t.Status == TripStatus.Open || t.Status == TripStatus.Pending)
            .OrderBy(t => t.TripStartDate)
            .ToListAsync(cancellationToken);

        var responses = trips.Select(t =>
        {
            var supplier = t.Supplier;
            string displayName;
            if (!string.IsNullOrWhiteSpace(supplier?.Profile?.DisplayName))
            {
                displayName = supplier!.Profile!.DisplayName;
            }
            else if (supplier is null)
            {
                displayName = "Buddy";
            }
            else
            {
                displayName = $"{supplier.FirstName} {supplier.LastName}".Trim();
            }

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

            var (usedSmall, usedMedium, usedLarge) = OrderCapacityCalculator.TallyAcceptedOrders(t.Orders);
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

        var (trip, requester, errorResult) = await GetTripAndRequesterAsync(id, request.RequesterId, cancellationToken);
        if (errorResult != null)
        {
            return errorResult;
        }

        var existingPending = RemoveDuplicatePendingOrders(trip!, requester!.Id);

        var (incomingSmall, incomingMedium, incomingLarge, error) = OrderCapacityCalculator.CalculateIncomingVolume(request.Products);
        if (error != null)
        {
            return BadRequest(error);
        }

        if (!OrderCapacityCalculator.HasCapacity(trip!, incomingSmall, incomingMedium, incomingLarge))
        {
            return BadRequest("Requested quantities exceed the Buddy's available capacity.");
        }

        var order = PreparePendingOrder(existingPending, requester, trip!, request.Products);

        if (existingPending is null)
        {
            context.Orders.Add(order);
        }

        trip!.Status = TripStatus.Pending;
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

        var (trip, requester, errorResult) = await GetTripAndRequesterAsync(id, request.RequesterId, cancellationToken);
        if (errorResult != null)
        {
            return errorResult;
        }

        // trip and requester are not null here due to errorResult check
        
        var existingPending = RemoveDuplicatePendingOrders(trip!, requester!.Id);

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

        var (incomingSmall, incomingMedium, incomingLarge, volError) = OrderCapacityCalculator.CalculateIncomingVolume(request.Products);
        if (volError != null)
        {
            return BadRequest(volError);
        }

        if (!OrderCapacityCalculator.HasCapacity(trip!, incomingSmall, incomingMedium, incomingLarge))
        {
            return BadRequest("Requested quantities exceed the Buddy's available capacity.");
        }

        var targetOrder = PreparePendingOrder(existingPending, requester, trip!, request.Products);

        if (existingPending is null)
        {
            context.Orders.Add(targetOrder);
        }

        await context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            orderId = targetOrder.OrderId,
            tripId = trip!.TripId,
            status = targetOrder.Status.ToString()
        });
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

        await context.SaveChangesAsync(cancellationToken);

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

    [HttpPost("{tripId:int}/cancel")]
    public async Task<IActionResult> CancelTrip(int tripId, [FromQuery] int supplierId, CancellationToken cancellationToken)
    {
        if (supplierId <= 0)
        {
            return BadRequest("SupplierId is required.");
        }

        var trip = await context.Trips
            .Include(t => t.Orders)
            .FirstOrDefaultAsync(t => t.TripId == tripId, cancellationToken);

        if (trip == null)
        {
            return NotFound();
        }

        if (trip.SupplierId != supplierId)
        {
            return Forbid();
        }

        if (trip.Status == TripStatus.Cancelled)
        {
            return BadRequest("Trip is already cancelled.");
        }

        if (trip.Status == TripStatus.Closed)
        {
            return BadRequest("Trip is already closed.");
        }

        var affectedOrders = trip.Orders.ToList();
        foreach (var order in affectedOrders)
        {
            order.Trip = null;
            order.TripId = null;
            order.Status = OrderStatus.Pending;
        }

        trip.Orders.Clear();
        trip.Status = TripStatus.Cancelled;

        context.Orders.UpdateRange(affectedOrders);
        context.Trips.Update(trip);
        await context.SaveChangesAsync(cancellationToken);

        return Ok(new { Message = "Trip cancelled" });
    }
    private OrderModel? RemoveDuplicatePendingOrders(TripModel trip, int requesterId)
    {
        var requesterOrders = trip.Orders.Where(o => o.RequesterId == requesterId).ToList();
        var existingPending = requesterOrders.Find(o => o.Status == OrderStatus.Pending);
        var duplicatePendings = requesterOrders.Where(o => o.Status == OrderStatus.Pending && existingPending != null && o.OrderId != existingPending.OrderId).ToList();

        if (duplicatePendings.Count > 0)
        {
            foreach (var dup in duplicatePendings)
            {
                context.Products.RemoveRange(dup.Products);
            }
            context.Orders.RemoveRange(duplicatePendings);
        }
        return existingPending;
    }

    private OrderModel PreparePendingOrder(OrderModel? existing, User requester, TripModel trip, List<AcceptTripProduct> products)
    {
        var order = existing ?? new OrderModel { RequesterId = requester.Id, Requester = requester, Trip = trip, TownModelId = trip.TownModelId, Status = OrderStatus.Pending };

        if (existing is not null)
        {
            context.Products.RemoveRange(existing.Products);
            existing.Products.Clear();
        }

        order.Trip = trip;
        order.TownModelId = trip.TownModelId;
        order.Status = OrderStatus.Pending;
        order.Products = products.Select(p => new ProductModel
        {
            Name = p.Name.Trim(),
            Description = string.IsNullOrWhiteSpace(p.Description) ? null : p.Description.Trim(),
            Category = p.Category,
            Quantity = p.Quantity
        }).ToList();

        return order;
    }

    private async Task<(TripModel? Trip, User? Requester, IActionResult? Error)> GetTripAndRequesterAsync(int tripId, int requesterId, CancellationToken cancellationToken)
    {
        var trip = await context.Trips
            .Include(t => t.Orders)
                .ThenInclude(o => o.Products)
            .FirstOrDefaultAsync(t => t.TripId == tripId, cancellationToken);

        if (trip is null)
        {
            return (null, null, NotFound());
        }

        var requester = await context.Users.FirstOrDefaultAsync(u => u.Id == requesterId, cancellationToken);
        if (requester is null)
        {
            return (trip, null, BadRequest("Requester not found."));
        }

        return (trip, requester, null);
    }
}
