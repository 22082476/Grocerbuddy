namespace GrocerBuddyApi.Contracts;

public sealed class TripListItemResponse
{
    public int Id { get; init; }
    public string BuddyName { get; init; } = string.Empty;
    public string Location { get; init; } = string.Empty;
    public string Status { get; init; } = string.Empty;
    public DateTime DepartureUtc { get; init; }
    public int RemainingSmall { get; init; }
    public int RemainingMedium { get; init; }
    public int RemainingLarge { get; init; }
}
