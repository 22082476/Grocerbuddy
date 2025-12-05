using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

[ApiController]
[Route("api/[controller]")]
public class ProductController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ProductController(ApplicationDbContext context)
    {
        _context = context;
    }

    // POST: /api/product
    [Route("api/product")]
    public async Task<IActionResult> CreateProduct([FromBody] ProductModel model)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        _context.Products.Add(model);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProductById), new { id = model.Id }, model);
    }

    // GET: /api/product/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetProductById(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null)
            return NotFound();

        return Ok(product);
    }

    // PUT: /api/product/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] ProductModel model)
    {
        if (id != model.Id)
            return BadRequest("Id in URL en body komen niet overeen.");

        if (!await _context.Products.AnyAsync(p => p.Id == id))
            return NotFound();

        _context.Entry(model).State = EntityState.Modified;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
