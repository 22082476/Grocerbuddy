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

    // Response DTO to avoid circular references
    public class OrderResponseDto
    {
        public int OrderId { get; set; }
        public int RequesterId { get; set; }
        public int TownId { get; set; }
        public List<ProductResponseDto> Products { get; set; } = new();
    }

    public class ProductResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public ProductCategory Category { get; set; }
        public int Quantity { get; set; }
    }

    // POST: /api/order
    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        // Validate requester exists
        var requester = await _context.Users.FindAsync(dto.RequesterId);
        if (requester == null)
            return BadRequest($"User with ID {dto.RequesterId} not found.");

        // Validate town exists
        var town = await _context.TownModel.FindAsync(dto.TownId);
        if (town == null)
            return BadRequest($"Town with ID {dto.TownId} not found.");

        // Create the order
        var order = new OrderModel
        {
            RequesterId = dto.RequesterId,
            TownId = dto.TownId,
            TripId = null,
            Products = new List<ProductModel>()
        };

        // Add products
        foreach (var productDto in dto.Products)
        {
            var product = new ProductModel
            {
                Name = productDto.Name,
                Category = productDto.Category,
                Quantity = productDto.Quantity
            };
            order.Products.Add(product);
        }

        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Return simple DTO without circular references
        var response = new OrderResponseDto
        {
            OrderId = order.OrderId,
            RequesterId = order.RequesterId,
            TownId = order.TownId,
            Products = order.Products.Select(p => new ProductResponseDto
            {
                Id = p.Id,
                Name = p.Name,
                Category = p.Category,
                Quantity = p.Quantity
            }).ToList()
        };

        return CreatedAtAction(nameof(GetOrderById), new { id = order.OrderId }, response);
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
