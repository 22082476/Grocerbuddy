using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Route("api/[controller]")]
[ApiController]
public class SupplierController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SupplierController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SupplierInputs supplier)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var town = await _context.TownModel.FindAsync(supplier.TownModelId);
        if (town == null)
        {
            return BadRequest("Town not found.");
        }

        supplier.TownModel = town;  
        _context.SupplierInputs.Add(supplier);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }

        return CreatedAtAction(nameof(GetAllSuppliers), new { id = supplier.Id }, supplier);
    }

    
    [HttpGet]
    public async Task<IActionResult> GetAllSuppliers()
    {
        var suppliers = await _context.RequesterInputs
                                   .Include(r => r.TownModel)
                                   .ToListAsync();
        return Ok(suppliers);
    }


}