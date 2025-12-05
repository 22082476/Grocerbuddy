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

    // DTO for creating an order
    public class CreateOrderDto
    {
        public int RequesterId { get; set; }
        public int TownId { get; set; }
        public List<ProductDto> Products { get; set; } = new();
    }

    public class ProductDto
    {
        public required string Name { get; set; }
        public ProductCategory Category { get; set; }
        public int Quantity { get; set; }
    }

    // POST: /api/order
    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
    {
        var order = new OrderModel
        {
            RequesterId = dto.RequesterId,
            TownId = dto.TownId,
            Products = dto.Products.Select(p => new ProductModel
            {
                Name = p.Name,
                Category = p.Category,
                Quantity = p.Quantity
            }).ToList()
        };

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Return anonymous object to avoid circular references
        return Ok(new
        {
            order.OrderId,
            order.RequesterId,
            order.TownId,
            Products = order.Products.Select(p => new
            {
                p.Id,
                p.Name,
                p.Category,
                p.Quantity
            })
        });
    }

    // GET: /api/order/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetOrderById(int id)
    {
        var order = await _context.Orders
            .Include(o => o.Requester)
            .Include(o => o.Products)
            .Include(o => o.Trip)
            .FirstOrDefaultAsync(o => o.OrderId == id);

        if (order == null)
            return NotFound();

        return Ok(order);
    }

    // PUT: /api/order/{id}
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
