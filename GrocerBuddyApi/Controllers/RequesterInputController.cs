using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using GrocerBuddyApi.Notifications.BuddyTrips;

namespace GrocerBuddyApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class RequestController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IBuddyTripNotificationService _notificationService;

    public RequestController(ApplicationDbContext context, IBuddyTripNotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] RequesterInputs requester, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var town = await _context.TownModel.FindAsync(new object?[] { requester.TownModelId }, cancellationToken);
        if (town == null)
        {
            return BadRequest("Town not found.");
        }

        requester.TownModel = town;  
        _context.RequesterInputs.Add(requester);

        try
        {
            await _context.SaveChangesAsync(cancellationToken);
            await TryCreateBuddyTripAsync(requester, cancellationToken);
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
                                       .Include(r => r.BuddyTrip)
                                       .ToListAsync();
        return Ok(requesters);
    }

    private async Task TryCreateBuddyTripAsync(RequesterInputs requester, CancellationToken cancellationToken)
    {
        if (await _context.BuddyTrips.AnyAsync(bt => bt.RequesterInputsId == requester.Id, cancellationToken))
        {
            return;
        }

        var supplier = await _context.SupplierInputs
                                     .Where(s => s.TownModelId == requester.TownModelId)
                                     .Where(s => !_context.BuddyTrips.Any(bt => bt.SupplierInputsId == s.Id))
                                     .OrderBy(s => s.RequestedDateTime)
                                     .FirstOrDefaultAsync(cancellationToken);

        var buddyTrip = new BuddyTrip
        {
            RequesterInputsId = requester.Id,
            SupplierInputsId = supplier?.Id,
            TownModelId = requester.TownModelId,
            Town = requester.TownModel,
            Date = DateTime.UtcNow,
            Progress = supplier is null ? BuddyTripProgress.Unmatched : BuddyTripProgress.Matched
        };

        _context.BuddyTrips.Add(buddyTrip);
        await _context.SaveChangesAsync(cancellationToken);

        if (buddyTrip.SupplierInputsId.HasValue)
        {
            await _notificationService.NotifyProgressChangedAsync(buddyTrip.Id, cancellationToken);
        }
    }
}
