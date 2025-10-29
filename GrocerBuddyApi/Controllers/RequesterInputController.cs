using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Route("api/[controller]")]
[ApiController]
public class RequestController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public RequestController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] RequesterInputs requester)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var town = await _context.TownModel.FindAsync(requester.TownModelId);
        if (town == null)
        {
            return BadRequest("Town not found.");
        }

        requester.TownModel = town;  
        _context.RequesterInputs.Add(requester);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
        {
            return StatusCode(500, $"Internal server error: {ex.Message}");
        }

        return CreatedAtAction(nameof(GetAllRequesters), new { id = requester.Id }, requester);
    }

   
    [HttpGet]
    public async Task<IActionResult> GetAllRequesters()
    {
    var requesters = await _context.RequesterInputs
                                   .Include(r => r.TownModel)
                                   .ToListAsync();
    return Ok(requesters);
    }


}