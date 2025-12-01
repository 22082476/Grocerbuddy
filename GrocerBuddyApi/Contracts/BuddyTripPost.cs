using System.Text.Json.Serialization;

namespace GrocerBuddyApi.Contracts;

// holds the main supplier trip info sent to the ui
public sealed record SupplierTrip(
    [property: JsonPropertyName("id")] int BuddyTripId,
    [property: JsonPropertyName("town")] string Town,
    [property: JsonPropertyName("supermarket")] string Supermarket,
    [property: JsonPropertyName("capacityLarge")] int CapacityLarge,
    [property: JsonPropertyName("capacityMedium")] int CapacityMedium,
    [property: JsonPropertyName("capacitySmall")] int CapacitySmall,
    [property: JsonPropertyName("tripDateTime")] DateTime TripDateTime,
    [property: JsonPropertyName("supplier")] Supplier Supplier
);

public sealed record Supplier(
    [property: JsonPropertyName("id")] string BuddyId,
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("email")] string Email
);