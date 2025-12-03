using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrocerBuddyApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BuddyTripController(ApplicationDbContext context) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        var trip = await context.BuddyTrips
            .Include(t => t.Town)
            .Include(t => t.Requester)
                .ThenInclude(r => r.TownModel)
            .Include(t => t.Supplier)
                .ThenInclude(s => s!.TownModel)
            .FirstOrDefaultAsync(t => t.Id == id, cancellationToken);

        if (trip is null)
        {
            return NotFound(new { message = "buddy trip not found" });
        }

        if (trip.Requester is not { } requester || trip.Supplier is not { } supplier)
        {
            return Ok(new
            {
                id = trip.Id,
                progress = trip.Progress.ToString(),
                town = trip.Town?.TownName ?? trip.Requester?.TownModel?.TownName ?? trip.Supplier?.TownModel?.TownName,
                message = "trip exists but waiting for a match"
            });
        }

        var townName = trip.Town?.TownName
                        ?? requester.TownModel?.TownName
                        ?? supplier.TownModel?.TownName
                        ?? string.Empty;

        var response = new BuddyTripResponse(
            trip.Id,
            trip.Progress.ToString(),
            townName,
            new BuddyTripParty(
                requester.Name,
                requester.Email,
                requester.Needs,
                null),
            new BuddyTripParty(
                supplier.Name,
                supplier.Email,
                supplier.Supermarket,
                supplier.RequestedDateTime == default
                    ? null
                    : supplier.RequestedDateTime.ToString("O"))
        );

        return Ok(response);
    }

    [HttpPost]
    public async Task<IActionResult> PostTrip([FromBody] TripModel trip)
    {
        if (trip is null)
            return BadRequest(new { message = "request body is required" });

        context.Trips.Add(trip);
        await context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = trip.TripId,});
    }
}
