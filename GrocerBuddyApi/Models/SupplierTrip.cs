using System;
using System.Text.Json.Serialization;

public enum TripStatusEnum
{
    Open,
    Pending,
    InProgress,
    Closed
}
public struct TripCapacity
{
    public Category CapacitySmall;
    public Category CapacityMedium;
    public Category CapacityLarge;
}

public class SupplierTrip
{
    public int SupplierTripId { get; set; }
    public required string Supermarket { get; set; }
    public int TownModelId { get; set; }
    public TownModel TownModel { get; set; } = null!; 
    public TripStatusEnum TripStatus { get; set; } = TripStatusEnum.Open;
    public TripCapacity TripCapacity { get; set; }
    public DateTime TripDeparture { get; set; }
    public int UserId { get; set; }
    public User Supplier { get; set; } = null!;
}




// using System.Text.Json.Serialization;

// namespace GrocerBuddyApi.Contracts;

// // holds the main supplier trip info sent to the ui
// public sealed record SupplierTrip(
//     [property: JsonPropertyName("id")] int BuddyTripId,
//     [property: JsonPropertyName("town")] string Town,
//     [property: JsonPropertyName("supermarket")] string Supermarket,
//     [property: JsonPropertyName("capacityLarge")] int CapacityLarge,
//     [property: JsonPropertyName("capacityMedium")] int CapacityMedium,
//     [property: JsonPropertyName("capacitySmall")] int CapacitySmall,
//     [property: JsonPropertyName("tripDateTime")] DateTime TripDateTime,
//     [property: JsonPropertyName("supplier")] Supplier Supplier
// );

// public sealed record Supplier(
//     [property: JsonPropertyName("id")] string BuddyId,
//     [property: JsonPropertyName("name")] string Name,
//     [property: JsonPropertyName("email")] string Email
// );