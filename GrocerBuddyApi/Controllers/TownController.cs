using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrocerBuddyApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class TownModelController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TownModelController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllTownModels()
    {
        var townModels = await _context.TownModel.ToListAsync();
        return Ok(townModels);  
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] TownModel townModel, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        _context.TownModel.Add(townModel);

        try
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }

        return CreatedAtAction(nameof(GetAllTownModels), new { id = townModel.Id }, townModel);
    }
}
