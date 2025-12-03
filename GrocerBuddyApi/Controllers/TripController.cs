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
        var data = await context.Trips
            .AsNoTracking()
            .Include(t => t.Supplier)
                .ThenInclude(u => u.Profile)
                    .ThenInclude(p => p.Town)
            .Where(t => t.Status == TripStatus.Open || t.Status == TripStatus.Pending)
            .OrderBy(t => t.TripStartDate)
            .Select(t => new
            {
                t.TripId,
                t.TripStartDate,
                t.Status,
                SupplierFirst = t.Supplier.FirstName,
                SupplierLast = t.Supplier.LastName,
                ProfileDisplay = t.Supplier.Profile != null ? t.Supplier.Profile.DisplayName : null,
                ProfileTown = t.Supplier.Profile != null && t.Supplier.Profile.Town != null ? t.Supplier.Profile.Town.TownName : null,
                SupplierCity = t.Supplier.City,
                Small = t.Capacity.SmallCapacity,
                Medium = t.Capacity.MediumCapacity,
                Large = t.Capacity.LargeCapacity
            })
            .ToListAsync(cancellationToken);

        var trips = data.Select(t =>
        {
            var displayName = !string.IsNullOrWhiteSpace(t.ProfileDisplay)
                ? t.ProfileDisplay!
                : $"{t.SupplierFirst} {t.SupplierLast}".Trim();

            string location;
            if (!string.IsNullOrWhiteSpace(t.ProfileTown))
            {
                location = t.ProfileTown!;
            }
            else
            {
                var parts = new List<string>();
                if (!string.IsNullOrWhiteSpace(t.SupplierCity))
                {
                    parts.Add(t.SupplierCity!.Trim());
                }

                // Province is not projected; keep city-only when province is missing
                location = parts.Count > 0 ? string.Join(", ", parts) : "Unknown";
            }

            return new TripListItemResponse
            {
                Id = t.TripId,
                BuddyName = displayName,
                Location = location,
                Status = t.Status.ToString(),
                DepartureUtc = t.TripStartDate,
                RemainingSmall = t.Small,
                RemainingMedium = t.Medium,
                RemainingLarge = t.Large
            };
        }).ToList();

        return Ok(trips);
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
            .Include(t => t.PendingOrders)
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

        int usedSmall = 0, usedMedium = 0, usedLarge = 0;

        void Tally(IEnumerable<OrderModel> orders)
        {
            foreach (var order in orders)
            {
                foreach (var product in order.Products)
                {
                    switch (product.Category)
                    {
                        case ProductCategory.Small:
                            usedSmall += product.Quantity;
                            break;
                        case ProductCategory.Medium:
                            usedMedium += product.Quantity;
                            break;
                        case ProductCategory.Large:
                            usedLarge += product.Quantity;
                            break;
                    }
                }
            }
        }

        Tally(trip.Orders);
        Tally(trip.PendingOrders);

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

        var order = new OrderModel
        {
            Requester = requester,
            PendingTrip = trip,
            Products = request.Products.Select(p => new ProductModel
            {
                Name = p.Name.Trim(),
                Description = string.IsNullOrWhiteSpace(p.Description) ? null : p.Description.Trim(),
                Category = p.Category,
                Quantity = p.Quantity
            }).ToList()
        };

        context.Orders.Add(order);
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
            .FirstOrDefaultAsync(o => o.PendingTrip != null && o.PendingTrip.TripId == id && o.Requester.Id == requesterId, cancellationToken);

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
            .Include(t => t.PendingOrders)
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

        var existingPending = trip.PendingOrders.FirstOrDefault(o => o.Requester.Id == requester.Id);

        if (request.Products is null || request.Products.Count == 0)
        {
            if (existingPending is not null)
            {
                // Remove the order and its products so the trip link is cleared
                context.Products.RemoveRange(existingPending.Products);
                context.Orders.Remove(existingPending);
                await context.SaveChangesAsync(cancellationToken);
            }
            return NoContent();
        }

        int usedSmall = 0, usedMedium = 0, usedLarge = 0;

        void Tally(IEnumerable<OrderModel> orders, OrderModel? skip = null)
        {
            foreach (var order in orders)
            {
                if (skip is not null && order.OrderId == skip.OrderId) continue;
                foreach (var product in order.Products)
                {
                    switch (product.Category)
                    {
                        case ProductCategory.Small:
                            usedSmall += product.Quantity;
                            break;
                        case ProductCategory.Medium:
                            usedMedium += product.Quantity;
                            break;
                        case ProductCategory.Large:
                            usedLarge += product.Quantity;
                            break;
                    }
                }
            }
        }

        Tally(trip.Orders);
        Tally(trip.PendingOrders, existingPending);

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

        var targetOrder = existingPending ?? new OrderModel { Requester = requester, PendingTrip = trip, Status = OrderStatus.Pending };

        if (existingPending is not null)
        {
            context.Products.RemoveRange(existingPending.Products);
            existingPending.Products.Clear();
        }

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
}
