using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Contracts;

public sealed record CreateUserRequest(
    [property: Required, MaxLength(100)] string FirstName,
    [property: Required, MaxLength(100)] string LastName,
    [property: Required, EmailAddress, MaxLength(320)] string Email,
    [property: Required, MaxLength(200)] string AddressLine1,
    [property: MaxLength(200)] string? AddressLine2,
    [property: Required, MaxLength(100)] string City,
    [property: Required, MaxLength(100)] string Province,
    [property: Required, MaxLength(20)] string PostalCode,
    [property: Required] UserRole Role);
