using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Contracts;

public sealed class UpdateUserRequest
{
    [MaxLength(100)]
    public string? FirstName { get; init; }

    [MaxLength(100)]
    public string? LastName { get; init; }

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
}
