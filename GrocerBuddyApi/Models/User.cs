using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Models;

public enum UserRole
{
    Receiver,
    Supplier
}

public class User
{
    public int Id { get; set; }

    [MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    [MaxLength(320)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(128)]
    public string Password { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? AddressLine1 { get; set; }

    [MaxLength(200)]
    public string? AddressLine2 { get; set; }

    [MaxLength(100)]
    public string? City { get; set; }

    [MaxLength(100)]
    public string? Province { get; set; }

    [MaxLength(20)]
    public string? PostalCode { get; set; }

    public UserRole Role { get; set; }

    public ICollection<UserConsent> Consents { get; set; } = new List<UserConsent>();

    public UserProfile? Profile { get; set; }
}
