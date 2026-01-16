using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace GrocerBuddyApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProductController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        [Route("api/product")]
        public async Task<IActionResult> CreateProduct([FromBody] ProductModel model, CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            _context.Products.Add(model);
            await _context.SaveChangesAsync(cancellationToken);

            return CreatedAtAction(nameof(GetProductById), new { id = model.Id }, model);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductById(int id, CancellationToken cancellationToken = default) // optional to match standard, but added for completeness elsewhere if needed
        {
            var product = await _context.Products.FindAsync(new object?[] { id }, cancellationToken);
            if (product == null)
                return NotFound();

            return Ok(product);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, [FromBody] ProductModel model, CancellationToken cancellationToken)
        {
            if (id != model.Id)
                return BadRequest("Id in URL en body komen niet overeen.");

            if (!await _context.Products.AnyAsync(p => p.Id == id, cancellationToken))
                return NotFound();

            _context.Entry(model).State = EntityState.Modified;
            await _context.SaveChangesAsync(cancellationToken);

            return NoContent();
        }
    }
}
