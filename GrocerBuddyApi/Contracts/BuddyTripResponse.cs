using System.Text.Json.Serialization;

namespace GrocerBuddyApi.Contracts;

// holds the main buddy trip info sent to the ui
public sealed record BuddyTripResponse(
    [property: JsonPropertyName("id")] int Id,
    [property: JsonPropertyName("progress")] string Progress,
    [property: JsonPropertyName("town")] string Town,
    [property: JsonPropertyName("requester")] BuddyTripParty Requester,
    [property: JsonPropertyName("supplier")] BuddyTripParty Supplier);

// holds the data for either the requester or supplier
public sealed record BuddyTripParty(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("email")] string Email,
    [property: JsonPropertyName("notes")] string? Notes,
    [property: JsonPropertyName("extra")] string? Extra);
