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
                ProfilePhotoUrl = p.ProfilePhotoUrl,
                DisplayName = p.DisplayName,
                TownModelId = p.TownModelId,
                TownName = p.Town.TownName,
                SearchRadiusKm = p.SearchRadiusKm,
                PreferredCapacity = p.PreferredCapacity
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

        if (request.SearchRadiusKm is < 1 or > 50)
        {
            return BadRequest("Search radius must be between 1 and 50 kilometers.");
        }

        if (request.PreferredCapacity < 1)
        {
            return BadRequest("Preferred capacity must be at least 1.");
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

        var photoUrl = string.IsNullOrWhiteSpace(request.ProfilePhotoUrl)
            ? null
            : request.ProfilePhotoUrl.Trim();

        var displayName = string.IsNullOrWhiteSpace(request.DisplayName)
            ? $"{user.FirstName} {user.LastName}".Trim()
            : request.DisplayName.Trim();

        profile.ProfilePhotoUrl = photoUrl;
        profile.TownModelId = request.TownModelId;
        profile.SearchRadiusKm = request.SearchRadiusKm;
        profile.PreferredCapacity = request.PreferredCapacity;
        profile.DisplayName = displayName;

        if (user.Profile is null)
        {
            context.UserProfiles.Add(profile);
        }

        await context.SaveChangesAsync(cancellationToken);

        var response = new UserProfileResponse
        {
            UserId = profile.UserId,
            ProfilePhotoUrl = profile.ProfilePhotoUrl,
            DisplayName = profile.DisplayName,
            TownModelId = profile.TownModelId,
            TownName = town.TownName,
            SearchRadiusKm = profile.SearchRadiusKm,
            PreferredCapacity = profile.PreferredCapacity
        };

        return Ok(response);
    }
}
