using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class OrderController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public OrderController(ApplicationDbContext context)
    {
        _context = context;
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
                Category = p.Category.ToString(),
                p.Quantity
            })
        });

        return Ok(response);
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
