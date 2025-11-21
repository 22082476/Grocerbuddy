using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Contracts;

public sealed class UpdateUserProfileRequest
{
    [MaxLength(2048)]
    public string? ProfilePhotoUrl { get; init; }

    [Required, MaxLength(120)]
    public string DisplayName { get; init; } = string.Empty;

    [Required]
    public int TownModelId { get; init; }

    [Range(1, 50)]
    public int SearchRadiusKm { get; init; }

    [Range(1, int.MaxValue)]
    public int PreferredCapacity { get; init; }
}

public sealed class UserProfileResponse
{
    public int UserId { get; init; }

    public string? ProfilePhotoUrl { get; init; }

    public string DisplayName { get; init; } = string.Empty;

    public int TownModelId { get; init; }

    public string TownName { get; init; } = string.Empty;

    public int SearchRadiusKm { get; init; }

    public int PreferredCapacity { get; init; }
}
