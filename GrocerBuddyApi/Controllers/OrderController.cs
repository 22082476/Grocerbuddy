using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Notifications.Orders;
using GrocerBuddyApi.Services;
using GrocerBuddyApi.Services.Email;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService? _emailService;

        public OrderController(ApplicationDbContext context, IEmailService? emailService = null)
        {
            _context = context;
            _emailService = emailService;
        }

        public class CreateOrderDto
        {
            [Required]
            public int RequesterId { get; set; }
            [Required]
            public int TownModelId { get; set; }
            public int? TownId { get; set; }
            public List<ProductDto> Products { get; set; } = new();
        }

        public class ProductDto
        {
            public required string Name { get; set; }
            public ProductCategory Category { get; set; }
            public int Quantity { get; set; }
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto, CancellationToken cancellationToken)
        {
            var townId = dto.TownModelId != 0 ? dto.TownModelId : dto.TownId ?? 0;
            var townExists = await _context.TownModel.AnyAsync(t => t.Id == townId, cancellationToken);
            if (!townExists)
            {
                return BadRequest("Invalid town.");
            }

            var order = new OrderModel
            {
                RequesterId = dto.RequesterId,
                TownModelId = townId,
                Products = dto.Products.Select(p => new ProductModel
                {
                    Name = p.Name,
                    Category = p.Category,
                    Quantity = p.Quantity
                }).ToList()
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync(cancellationToken);

            return Ok(new
            {
                order.OrderId,
                order.RequesterId,
                order.TownModelId,
                TownId = order.TownModelId,
                Products = order.Products.Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Category,
                    p.Quantity
                })
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Requester)
                .Include(o => o.Products)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Town)
                .Include(o => o.Town)
                .FirstOrDefaultAsync(o => o.OrderId == id);

            if (order == null)
                return NotFound();

            return Ok(order);
        }
        // Get all pending orders for a specific trip
        [HttpGet("trip/{tripId:int}")]
        public async Task<IActionResult> GetPendingOrdersForTrip(int tripId)
        {
            var pendingOrders = await _context.Orders
            .Where(o => o.TripId == tripId && o.Status == OrderStatus.Pending)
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
            .ToListAsync();

            return Ok(pendingOrders);
        }

        // Get all open orders (Status == Pending and TripId == null)
        [HttpGet("open")]
        public async Task<IActionResult> GetOpenOrders(CancellationToken cancellationToken)
        {
            var openOrders = await _context.Orders
                .AsNoTracking()
                .Include(o => o.Requester)
                .Include(o => o.Town)
                .Include(o => o.Products)
                .Where(o => o.Status == OrderStatus.Pending && o.TripId == null)
                .Select(o => new
                {
                    o.OrderId,
                    o.RequesterId,
                    RequesterName = $"{o.Requester.FirstName} {o.Requester.LastName}",
                    Location = o.Town != null ? o.Town.TownName : "Unknown",
                    o.TownModelId,
                    Products = o.Products.Select(p => new
                    {
                        p.Id,
                        p.Name,
                        p.Category,
                        p.Quantity
                    })
                })
                .ToListAsync(cancellationToken);

            return Ok(openOrders);
        }

        public class AssignOrderRequest
        {
            public int TripId { get; set; }
            public int SupplierId { get; set; }
        }

        // Assign an open order to a trip
        [HttpPost("assign/{orderId:int}")]
        public async Task<IActionResult> AssignOrderToTrip(int orderId, [FromBody] AssignOrderRequest request, CancellationToken cancellationToken)
        {
            if (request.SupplierId <= 0)
            {
                return BadRequest("SupplierId is required.");
            }

            var order = await _context.Orders
                .Include(o => o.Products)
                .Include(o => o.Requester)
                .FirstOrDefaultAsync(o => o.OrderId == orderId, cancellationToken);

            if (order == null)
            {
                return NotFound("Order not found.");
            }

            if (order.Status != OrderStatus.Pending || order.TripId != null)
            {
                return BadRequest("Order is not open for assignment.");
            }

            var trip = await _context.Trips
                .Include(t => t.Orders)
                    .ThenInclude(o => o.Products)
                .Include(t => t.Orders)
                    .ThenInclude(o => o.Requester)
                .Include(t => t.Supplier)
                .Include(t => t.Town)
                .FirstOrDefaultAsync(t => t.TripId == request.TripId, cancellationToken);

            if (trip == null)
            {
                return NotFound("Trip not found.");
            }

            if (trip.SupplierId != request.SupplierId)
            {
                return Forbid();
            }

            if (trip.Status == TripStatus.Cancelled || trip.Status == TripStatus.Closed)
            {
                return BadRequest("Trip is not accepting orders.");
            }

            if (trip.TripOffsetDate <= DateTime.UtcNow)
            {
                return BadRequest("Trip cutoff has passed.");
            }

            if (trip.TownModelId != order.TownModelId)
            {
                return BadRequest("Order town does not match trip town.");
            }

            if (order.Products.Count == 0)
            {
                return BadRequest("Order has no products.");
            }

            var (incomingSmall, incomingMedium, incomingLarge, volumeError) = OrderCapacityCalculator.CalculateOrderVolume(order.Products);
            if (volumeError != null)
            {
                return BadRequest(volumeError);
            }

            if (!OrderCapacityCalculator.HasCapacity(trip, incomingSmall, incomingMedium, incomingLarge))
            {
                return BadRequest("Requested quantities exceed the Buddy's available capacity.");
            }

            order.TripId = request.TripId;
            order.Trip = trip;
            order.Status = OrderStatus.Accepted; // Automatically accept when proactively picking up

            if (trip.Orders == null) trip.Orders = new List<OrderModel>();
            if (!trip.Orders.Contains(order))
            {
                trip.Orders.Add(order);
            }

            if (trip.Status == TripStatus.Pending && !trip.Orders.Any(o => o.Status == OrderStatus.Pending))
            {
                trip.Status = TripStatus.Open;
            }

            _context.Orders.Update(order);
            _context.Trips.Update(trip);
            await _context.SaveChangesAsync(cancellationToken);

            var outboundEmails = BuildAcceptedEmails(order, trip);
            await TrySendEmailsAsync(outboundEmails, cancellationToken);

            return Ok(new
            {
                Message = "Order assigned to trip successfully.",
                orderId = order.OrderId,
                tripId = trip.TripId,
                status = order.Status.ToString()
            });
        }

        // Accept an order for a specific trip
        [HttpPost("accept/{orderId:int}")]
        public async Task<IActionResult> PostPendingOrdersAccept(int orderId, CancellationToken cancellationToken = default)
        {
            var order = await _context.Orders
                .Include(o => o.Products)
                .Include(o => o.Requester)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Orders)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Supplier)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Town)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Orders)
                        .ThenInclude(o => o.Products)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Orders)
                        .ThenInclude(o => o.Requester)
                .FirstOrDefaultAsync(o => o.OrderId == orderId, cancellationToken);
            if (order == null || order.Status != OrderStatus.Pending)
            {
                return NotFound();
            }

            var tripId = order.TripId;
            var trip = order.Trip;
            if (trip == null)
            {
                return NotFound();
            }

            order.Status = OrderStatus.Accepted;

            // Check if there are other orders pending for the same trip
            var otherPendingOrders = await _context.Orders
                .Where(o => o.TripId == tripId && o.Status == OrderStatus.Pending && o.OrderId != orderId)
                .ToListAsync(cancellationToken);

            if (otherPendingOrders.Count == 0)
            {
                trip.Status = TripStatus.Open;
            }

            if (trip.Orders == null)
            {
                trip.Orders = new List<OrderModel>();
            }
                
            if (!trip.Orders.Contains(order))
            {
                trip.Orders.Add(order);
            }

            _context.Trips.Update(trip);
            _context.Orders.Update(order);

            await _context.SaveChangesAsync(cancellationToken);

            var outboundEmails = BuildAcceptedEmails(order, trip);
            await TrySendEmailsAsync(outboundEmails, cancellationToken);

            return Ok(new { Message = "Order accepted" });
        }

        [HttpPost("decline/{orderId:int}")]
        public async Task<IActionResult> PostPendingOrdersDecline(int orderId, CancellationToken cancellationToken)
        {
            var order = await _context.Orders.FindAsync(new object?[] { orderId }, cancellationToken);
            if (order == null || order.Status != OrderStatus.Pending)
            {
                return NotFound();
            }

            var tripId = order.TripId;
            var trip  = await _context.Trips.FindAsync(new object?[] { order.TripId }, cancellationToken);
            if (trip == null)
            {
                return NotFound();
            }

            var otherPendingOrders = await _context.Orders
                .Where(o => o.TripId == tripId && o.Status == OrderStatus.Pending && o.OrderId != orderId)
                .ToListAsync(cancellationToken);

            if (otherPendingOrders.Count == 0)
            {
                trip.Status = TripStatus.Open;
            }

            order.Status = OrderStatus.Declined;

            _context.Orders.Update(order);
            _context.Trips.Update(trip);
            
            await _context.SaveChangesAsync(cancellationToken);

            return Ok();
        }

        [HttpPost("cancel/{orderId:int}")]
        public async Task<IActionResult> CancelOrderBySupplier(int orderId, [FromQuery] int supplierId, CancellationToken cancellationToken = default)
        {
            if (supplierId <= 0)
            {
                return BadRequest("SupplierId is required.");
            }

            var order = await _context.Orders
                .Include(o => o.Products)
                .Include(o => o.Requester)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Supplier)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Town)
                .FirstOrDefaultAsync(o => o.OrderId == orderId, cancellationToken);

            if (order == null)
            {
                return NotFound();
            }

            var validationResult = ValidateSupplierCancellation(order, supplierId);
            if (validationResult != null)
            {
                return validationResult;
            }

            var hasOtherPending = await _context.Orders.AnyAsync(o =>
                o.TripId == order.TripId &&
                o.Status == OrderStatus.Pending &&
                o.OrderId != orderId, cancellationToken);

            if (!hasOtherPending && order.Trip.Status == TripStatus.Pending)
            {
                order.Trip.Status = TripStatus.Open;
            }

            var outboundEmails = BuildCanceledEmails(
                order,
                canceledByRequester: false,
                canceledBySupplier: true);

            var trip = order.Trip;
            if (trip?.Orders != null)
            {
                trip.Orders.Remove(order);
            }

            order.Trip = null;
            order.TripId = null;
            order.Status = OrderStatus.Pending;

            _context.Orders.Update(order);
            if (trip != null)
            {
                _context.Trips.Update(trip);
            }
            await _context.SaveChangesAsync(cancellationToken);

            await TrySendEmailsAsync(outboundEmails, cancellationToken);

            return Ok(new { Message = "Order canceled" });
        }
        

        [HttpGet("requester/{requesterId:int}")]
        public async Task<IActionResult> GetOrdersForRequester(int requesterId)
        {
            var orders = await _context.Orders
                .AsNoTracking()
                .Include(o => o.Products)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Town)
                .Where(o => o.RequesterId == requesterId)
                .OrderByDescending(o => o.OrderId)
                .ToListAsync();

            var response = orders.Select(o => new
            {
                o.OrderId,
                Status = o.Status.ToString(),
                o.TripId,
                Trip = o.Trip is null
                    ? null
                    : new
                    {
                        o.Trip.TripId,
                        o.Trip.Supermarket,
                        o.Trip.TownModelId,
                        TownName = o.Trip.Town?.TownName,
                        o.Trip.TripStartDate,
                        o.Trip.TripOffsetDate
                    },
                Products = o.Products.Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Description,
                    p.Category,
                    p.Quantity
                })
            });

            return Ok(response);
        }

        [HttpDelete("{orderId:int}")]
        public async Task<IActionResult> DeleteOrder(int orderId, [FromQuery] int requesterId, CancellationToken cancellationToken = default)
        {
            if (requesterId <= 0)
            {
                return BadRequest("RequesterId is required.");
            }

            var order = await _context.Orders
                .Include(o => o.Products)
                .Include(o => o.Requester)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Supplier)
                .Include(o => o.Trip)
                    .ThenInclude(t => t!.Town)
                .FirstOrDefaultAsync(o => o.OrderId == orderId, cancellationToken);

            if (order == null)
            {
                return NotFound();
            }

            if (order.RequesterId != requesterId)
            {
                return Forbid();
            }

            if (order.Trip == null)
            {
                if (order.Status != OrderStatus.Pending)
                {
                    return BadRequest("Only pending orders can be canceled.");
                }

                _context.Orders.Remove(order);
                await _context.SaveChangesAsync(cancellationToken);
                return NoContent();
            }

            if (order.Status == OrderStatus.Declined)
            {
                return BadRequest("Declined orders cannot be removed.");
            }

            var now = DateTime.UtcNow;
            if (order.Trip.TripOffsetDate <= now)
            {
                return BadRequest("Order can no longer be removed.");
            }

            var hasOtherPending = await _context.Orders.AnyAsync(o =>
                o.TripId == order.TripId &&
                o.Status == OrderStatus.Pending &&
                o.OrderId != orderId, cancellationToken);

            if (!hasOtherPending && order.Trip.Status == TripStatus.Pending)
            {
                order.Trip.Status = TripStatus.Open;
            }

            var cancelEmails = BuildCanceledEmails(
                order,
                canceledByRequester: true,
                canceledBySupplier: false);

            var trip = order.Trip;
            order.Trip = null;
            order.TripId = null;
            order.Status = OrderStatus.Pending;

            _context.Orders.Update(order);
            _context.Trips.Update(trip);

            await _context.SaveChangesAsync(cancellationToken);

            await TrySendEmailsAsync(cancelEmails, cancellationToken);

            return NoContent();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOrder(int id, [FromBody] OrderModel order, CancellationToken cancellationToken)
        {
            if (id != order.OrderId)
                return BadRequest("OrderId in URL en body komen niet overeen.");

            _context.Entry(order).State = EntityState.Modified;
            await _context.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static IActionResult? ValidateSupplierCancellation(OrderModel order, int supplierId)
        {
            if (order.Trip == null)
            {
                return new BadRequestObjectResult("Order is not linked to a trip.");
            }

            if (order.Trip.SupplierId != supplierId)
            {
                return new ForbidResult();
            }

            if (order.Status != OrderStatus.Accepted)
            {
                return new BadRequestObjectResult("Only accepted orders can be canceled.");
            }

            if (order.Trip.TripOffsetDate <= DateTime.UtcNow)
            {
                return new BadRequestObjectResult("Order can no longer be canceled.");
            }

            return null;
        }

        private List<SendEmailRequest> BuildAcceptedEmails(OrderModel order, TripModel trip)
        {
            var emails = new List<SendEmailRequest>();
            if (_emailService == null)
            {
                return emails;
            }

            var supplier = trip.Supplier;
            var supplierName = supplier == null
                ? "your buddy"
                : $"{supplier.FirstName} {supplier.LastName}".Trim();

            var acceptedOrders = trip.Orders
                .Where(o => o.Status == OrderStatus.Accepted)
                .ToList();

            var (requesterSubject, requesterHtml) = OrderAcceptedEmailTemplates.ForRequester(order, trip, supplierName);
            emails.Add(new SendEmailRequest(order.Requester.Email, requesterSubject, requesterHtml));

            if (supplier != null)
            {
                var (supplierSubject, supplierHtml) = OrderAcceptedEmailTemplates.ForSupplier(trip, supplier, acceptedOrders);
                emails.Add(new SendEmailRequest(supplier.Email, supplierSubject, supplierHtml));
            }

            return emails;
        }

        private List<SendEmailRequest> BuildCanceledEmails(
            OrderModel order,
            bool canceledByRequester,
            bool canceledBySupplier)
        {
            var emails = new List<SendEmailRequest>();
            if (_emailService == null || order.Trip == null)
            {
                return emails;
            }

            var supplier = order.Trip.Supplier;
            var supplierName = supplier == null
                ? "your buddy"
                : $"{supplier.FirstName} {supplier.LastName}".Trim();

            var (requesterSubject, requesterHtml) = OrderCanceledEmailTemplates.ForRequester(
                order,
                order.Trip,
                supplierName,
                canceledByRequester: canceledByRequester);

            emails.Add(new SendEmailRequest(order.Requester.Email, requesterSubject, requesterHtml));

            if (supplier != null)
            {
                var (supplierSubject, supplierHtml) = OrderCanceledEmailTemplates.ForSupplier(
                    order,
                    order.Trip,
                    supplier,
                    canceledBySupplier: canceledBySupplier);

                emails.Add(new SendEmailRequest(supplier.Email, supplierSubject, supplierHtml));
            }

            return emails;
        }

        private async Task TrySendEmailsAsync(
            List<SendEmailRequest> requests,
            CancellationToken cancellationToken)
        {
            if (_emailService == null || requests.Count == 0)
            {
                return;
            }

            try
            {
                foreach (var request in requests)
                {
                    await _emailService.SendAsync(request, cancellationToken);
                }
            }
            catch (Exception ex)
            {
                _ = ex;
                // Email failures are non-fatal; avoid blocking the main request.
            }
        }

    }
}

