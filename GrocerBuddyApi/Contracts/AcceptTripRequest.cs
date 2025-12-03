using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;

namespace GrocerBuddyApi.Contracts;

public sealed class AcceptTripRequest
{
    [Required]
    public int RequesterId { get; init; }

    [Required]
    [ValidateNever] // manual validation in TripController; allow empty list for delete flows
    public List<AcceptTripProduct> Products { get; init; } = new();
}

public sealed class AcceptTripProduct
{
    [Required]
    [MaxLength(200)]
    public string Name { get; init; } = string.Empty;

    [MaxLength(512)]
    public string? Description { get; init; }

    [Required]
    public ProductCategory Category { get; init; }

    [Range(1, 999)]
    public int Quantity { get; init; }
}
