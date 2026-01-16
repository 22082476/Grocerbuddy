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
public class SupplierController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IBuddyTripNotificationService _notificationService;

    public SupplierController(ApplicationDbContext context, IBuddyTripNotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SupplierInputs supplier, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var town = await _context.TownModel.FindAsync(new object?[] { supplier.TownModelId }, cancellationToken);
        if (town == null)
        {
            return BadRequest("Town not found.");
        }

        supplier.TownModel = town;  
        _context.SupplierInputs.Add(supplier);

        try
        {
            await _context.SaveChangesAsync(cancellationToken);
            await TryMatchExistingBuddyTripAsync(supplier, cancellationToken);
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
        var suppliers = await _context.SupplierInputs
                                      .Include(r => r.TownModel)
                                      .Include(r => r.BuddyTrip)
                                      .ToListAsync();
        return Ok(suppliers);
    }

    private async Task TryMatchExistingBuddyTripAsync(SupplierInputs supplier, CancellationToken cancellationToken)
    {
        if (await _context.BuddyTrips.AnyAsync(bt => bt.SupplierInputsId == supplier.Id, cancellationToken))
        {
            return;
        }

        var buddyTrip = await _context.BuddyTrips
                                      .Where(bt => bt.TownModelId == supplier.TownModelId && bt.SupplierInputsId == null)
                                      .OrderBy(bt => bt.Date)
                                      .FirstOrDefaultAsync(cancellationToken);

        if (buddyTrip is null)
        {
            var requester = await _context.RequesterInputs
                                          .Where(r => r.TownModelId == supplier.TownModelId)
                                          .Where(r => !_context.BuddyTrips.Any(bt => bt.RequesterInputsId == r.Id))
                                          .OrderBy(r => r.Id)
                                          .FirstOrDefaultAsync(cancellationToken);

            if (requester is null)
            {
                return;
            }

            var newBuddyTrip = new BuddyTrip
            {
                RequesterInputsId = requester.Id,
                SupplierInputsId = supplier.Id,
                TownModelId = supplier.TownModelId,
                Date = DateTime.UtcNow,
                Progress = BuddyTripProgress.Matched
            };

            _context.BuddyTrips.Add(newBuddyTrip);
            await _context.SaveChangesAsync(cancellationToken);
            await _notificationService.NotifyProgressChangedAsync(newBuddyTrip.Id, cancellationToken);
            return;
        }

        buddyTrip.SupplierInputsId = supplier.Id;
        buddyTrip.Supplier = supplier;
        buddyTrip.Progress = BuddyTripProgress.Matched;
        buddyTrip.Date = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);
        await _notificationService.NotifyProgressChangedAsync(buddyTrip.Id, cancellationToken);
    }
}
