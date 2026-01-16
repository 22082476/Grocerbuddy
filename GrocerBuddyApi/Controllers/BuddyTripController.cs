using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GrocerBuddyApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BuddyTripController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BuddyTripController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        var trip = await _context.BuddyTrips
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
    public async Task<IActionResult> PostTrip([FromBody] TripModel trip, CancellationToken cancellationToken)
    {
        if (trip is null)
            return BadRequest(new { message = "request body is required" });

        var town = await _context.TownModel.FindAsync(new object?[] { trip.TownModelId }, cancellationToken);
        if (town == null)
        {
            return BadRequest("Town not found.");
        }
        trip.Town = town;  

        var supplier = await _context.Users.FindAsync(new object?[] { trip.SupplierId }, cancellationToken);
        if (supplier == null)
        {
            return BadRequest("Supplier not found.");
        }
        trip.Supplier = supplier;

        _context.Trips.Add(trip);

        await _context.SaveChangesAsync(cancellationToken);

        return StatusCode(201, new 
        { 
            message = "Trip created successfully", 
            tripId = trip.TripId 
        });
    }
}
