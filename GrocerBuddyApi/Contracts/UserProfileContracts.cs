using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Contracts;

public sealed class UpdateUserProfileRequest
{
    [Required, MaxLength(120)]
    public string DisplayName { get; init; } = string.Empty;

    [Required]
    public int TownModelId { get; init; }
}

public sealed class UserProfileResponse
{
    public int UserId { get; init; }

    public string DisplayName { get; init; } = string.Empty;

    public int TownModelId { get; init; }

    public string TownName { get; init; } = string.Empty;
}
