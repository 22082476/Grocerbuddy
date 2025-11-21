using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Contracts;

public sealed class CreateUserRequest
{
    [Required, MaxLength(100)]
    public string FirstName { get; init; } = string.Empty;

    [Required, MaxLength(100)]
    public string LastName { get; init; } = string.Empty;

    [Required, EmailAddress, MaxLength(320)]
    public string Email { get; init; } = string.Empty;

    [Required, MaxLength(128)]
    public string Password { get; init; } = string.Empty;

    [MaxLength(200)]
    public string? AddressLine1 { get; init; }

    [MaxLength(200)]
    public string? AddressLine2 { get; init; }

    [MaxLength(100)]
    public string? City { get; init; }

    [MaxLength(100)]
    public string? Province { get; init; }

    [MaxLength(20)]
    public string? PostalCode { get; init; }

    [Required]
    public UserRole Role { get; init; }

    [Required, MaxLength(50)]
    public string ConsentVersion { get; init; } = string.Empty;

    [Required]
    public DateTimeOffset ConsentAt { get; init; }
}
