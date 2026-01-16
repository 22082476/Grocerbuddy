using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Notifications.Orders;
using GrocerBuddyApi.Services.Email;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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
        public int RequesterId { get; set; }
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
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
    {
        var townId = dto.TownModelId != 0 ? dto.TownModelId : dto.TownId ?? 0;
        var townExists = await _context.TownModel.AnyAsync(t => t.Id == townId);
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
        await _context.SaveChangesAsync();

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
                .ThenInclude(t => t.Town)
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

    // Accept an order for a specific trip
    [HttpPost("accept/{orderId:int}")]
    public async Task<IActionResult> PostPendingOrdersAccept(int orderId, CancellationToken cancellationToken = default)
    {
        var order = await _context.Orders
            .Include(o => o.Products)
            .Include(o => o.Requester)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Supplier)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Town)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Orders)
                    .ThenInclude(o => o.Products)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Orders)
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

        if (!otherPendingOrders.Any())
        {
            trip.Status = TripStatus.Open;
        }

        if (trip.Orders == null)
        {
            trip.Orders = new List<OrderModel>();
        }
            
        if (trip.Orders.Contains(order) == false)
        {
            trip.Orders.Add(order);
        }

        _context.Trips.Update(trip);
        _context.Orders.Update(order);

        await _context.SaveChangesAsync(cancellationToken);

        try
        {
            var supplier = trip.Supplier;
            var supplierName = supplier == null
                ? "your buddy"
                : $"{supplier.FirstName} {supplier.LastName}".Trim();

            var acceptedOrders = trip.Orders
                .Where(o => o.Status == OrderStatus.Accepted)
                .ToList();

            if (_emailService != null)
            {
                var (requesterSubject, requesterHtml) = OrderAcceptedEmailTemplates.ForRequester(order, trip, supplierName);
                await _emailService.SendAsync(new SendEmailRequest(order.Requester.Email, requesterSubject, requesterHtml), cancellationToken);

                if (supplier != null)
                {
                    var (supplierSubject, supplierHtml) = OrderAcceptedEmailTemplates.ForSupplier(trip, supplier, acceptedOrders);
                    await _emailService.SendAsync(new SendEmailRequest(supplier.Email, supplierSubject, supplierHtml), cancellationToken);
                }
            }
        }
        catch
        {
        }

        return Ok(new { Message = "Order accepted" });
    }

    [HttpPost("decline/{orderId:int}")]
    public async Task<IActionResult> PostPendingOrdersDecline(int orderId)
    {
        var order = await _context.Orders.FindAsync(orderId);
        if (order == null || order.Status != OrderStatus.Pending)
        {
            return NotFound();
        }

        var tripId = order.TripId;
        var trip  = await _context.Trips.FindAsync(order.TripId);
        if (trip == null)
        {
            return NotFound();
        }

        var otherPendingOrders = await _context.Orders
            .Where(o => o.TripId == tripId && o.Status == OrderStatus.Pending && o.OrderId != orderId)
            .ToListAsync();

        if (!otherPendingOrders.Any())
        {
            trip.Status = TripStatus.Open;
        }

        order.Status = OrderStatus.Declined;

        _context.Orders.Update(order);
        _context.Trips.Update(trip);
        
        await _context.SaveChangesAsync();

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
                .ThenInclude(t => t.Supplier)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Town)
            .FirstOrDefaultAsync(o => o.OrderId == orderId, cancellationToken);

        if (order == null)
        {
            return NotFound();
        }

        if (order.Trip == null)
        {
            return BadRequest("Order is not linked to a trip.");
        }

        if (order.Trip.SupplierId != supplierId)
        {
            return Forbid();
        }

        if (order.Status != OrderStatus.Accepted)
        {
            return BadRequest("Only accepted orders can be canceled.");
        }

        if (order.Trip.TripOffsetDate <= DateTime.UtcNow)
        {
            return BadRequest("Order can no longer be canceled.");
        }

        var outboundEmails = new List<SendEmailRequest>();
        if (_emailService != null)
        {
            var supplier = order.Trip.Supplier;
            var supplierName = supplier == null
                ? "your buddy"
                : $"{supplier.FirstName} {supplier.LastName}".Trim();

            var (requesterSubject, requesterHtml) = OrderCanceledEmailTemplates.ForRequester(
                order,
                order.Trip,
                supplierName,
                canceledByRequester: false);

            outboundEmails.Add(new SendEmailRequest(order.Requester.Email, requesterSubject, requesterHtml));

            if (supplier != null)
            {
                var (supplierSubject, supplierHtml) = OrderCanceledEmailTemplates.ForSupplier(
                    order,
                    order.Trip,
                    supplier,
                    canceledBySupplier: true);

                outboundEmails.Add(new SendEmailRequest(supplier.Email, supplierSubject, supplierHtml));
            }
        }

        _context.Products.RemoveRange(order.Products);
        _context.Orders.Remove(order);
        await _context.SaveChangesAsync(cancellationToken);

        if (_emailService != null && outboundEmails.Count > 0)
        {
            try
            {
                foreach (var request in outboundEmails)
                {
                    await _emailService.SendAsync(request, cancellationToken);
                }
            }
            catch
            {
            }
        }

        return Ok(new { Message = "Order canceled" });
    }
    

    [HttpGet("requester/{requesterId:int}")]
    public async Task<IActionResult> GetOrdersForRequester(int requesterId)
    {
        var orders = await _context.Orders
            .AsNoTracking()
            .Include(o => o.Products)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Town)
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
                .ThenInclude(t => t.Supplier)
            .Include(o => o.Trip)
                .ThenInclude(t => t.Town)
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
            return BadRequest("Order is not linked to a trip.");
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

        if (order.Status == OrderStatus.Pending)
        {
            var hasOtherPending = await _context.Orders.AnyAsync(o =>
                o.TripId == order.TripId &&
                o.Status == OrderStatus.Pending &&
                o.OrderId != orderId);

            if (!hasOtherPending && order.Trip.Status == TripStatus.Pending)
            {
                order.Trip.Status = TripStatus.Open;
            }
        }

        var cancelEmails = new List<SendEmailRequest>();
        if (_emailService != null && order.Trip != null)
        {
            var supplier = order.Trip.Supplier;
            var supplierName = supplier == null
                ? "your buddy"
                : $"{supplier.FirstName} {supplier.LastName}".Trim();

            var (requesterSubject, requesterHtml) = OrderCanceledEmailTemplates.ForRequester(
                order,
                order.Trip,
                supplierName,
                canceledByRequester: true);

            cancelEmails.Add(new SendEmailRequest(order.Requester.Email, requesterSubject, requesterHtml));

            if (supplier != null)
            {
                var (supplierSubject, supplierHtml) = OrderCanceledEmailTemplates.ForSupplier(
                    order,
                    order.Trip,
                    supplier,
                    canceledBySupplier: false);

                cancelEmails.Add(new SendEmailRequest(supplier.Email, supplierSubject, supplierHtml));
            }
        }

        _context.Products.RemoveRange(order.Products);
        _context.Orders.Remove(order);

        await _context.SaveChangesAsync(cancellationToken);

        if (_emailService != null && cancelEmails.Count > 0)
        {
            try
            {
                foreach (var request in cancelEmails)
                {
                    await _emailService.SendAsync(request, cancellationToken);
                }
            }
            catch
            {
            }
        }

        return NoContent();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateOrder(int id, [FromBody] OrderModel order)
    {
        if (id != order.OrderId)
            return BadRequest("OrderId in URL en body komen niet overeen.");

        _context.Entry(order).State = EntityState.Modified;
        await _context.SaveChangesAsync();

        return NoContent();
    }

}

