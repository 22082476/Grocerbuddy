using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Route("api/[controller]")]
[ApiController]
public class UserProfileController(ApplicationDbContext context) : ControllerBase
{
    [HttpGet("{userId:int}")]
    public async Task<IActionResult> Get(int userId, CancellationToken cancellationToken)
    {
        var profile = await context.UserProfiles.AsNoTracking()
            .Include(p => p.Town)
            .Where(p => p.UserId == userId)
            .Select(p => new UserProfileResponse
            {
                UserId = p.UserId,
                DisplayName = p.DisplayName,
                TownModelId = p.TownModelId,
                TownName = p.Town.TownName
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (profile is not null)
        {
            return Ok(profile);
        }

        var userExists = await context.Users.AnyAsync(u => u.Id == userId, cancellationToken);
        return userExists
            ? NotFound()
            : NotFound($"User {userId} was not found.");
    }

    [HttpPut("{userId:int}")]
    public async Task<IActionResult> Upsert(int userId, [FromBody] UpdateUserProfileRequest request, CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var user = await context.Users
            .Include(u => u.Profile)
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user is null)
        {
            return NotFound($"User {userId} was not found.");
        }

        var town = await context.TownModel
            .AsNoTracking()
            .FirstOrDefaultAsync(t => t.Id == request.TownModelId, cancellationToken);

        if (town is null)
        {
            return BadRequest("Town was not found.");
        }

        var profile = user.Profile ?? new UserProfile { UserId = user.Id };

        var displayName = string.IsNullOrWhiteSpace(request.DisplayName)
            ? $"{user.FirstName} {user.LastName}".Trim()
            : request.DisplayName.Trim();

        profile.TownModelId = request.TownModelId;
        profile.DisplayName = displayName;
        profile.SearchRadiusKm = profile.SearchRadiusKm == 0 ? 10 : profile.SearchRadiusKm;
        profile.PreferredCapacity = profile.PreferredCapacity == 0 ? 1 : profile.PreferredCapacity;

        if (user.Profile is null)
        {
            context.UserProfiles.Add(profile);
        }

        await context.SaveChangesAsync(cancellationToken);

        var response = new UserProfileResponse
        {
            UserId = profile.UserId,
            DisplayName = profile.DisplayName,
            TownModelId = profile.TownModelId,
            TownName = town.TownName
        };

        return Ok(response);
    }
}
