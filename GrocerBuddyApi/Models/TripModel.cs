using System.Text.Json.Serialization;

namespace GrocerBuddyApi.Models;

public enum TripStatus
{
    Open,
    Pending,
    InProgress,
    Closed,
    Cancelled
}
public class TripCapacity
{
    public int SmallCapacity { get; set; }
    public int MediumCapacity { get; set; }
    public int LargeCapacity { get; set; }
}
public class TripModel
{
    public int TripId { get; set; }
    public string Supermarket { get; set; } = string.Empty;
    public int TownModelId { get; set; }

    [JsonIgnore]
    public TownModel? Town { get; set; }

    public TripStatus Status { get; set; } = TripStatus.Open;
    public DateTime TripStartDate { get; set; }
    public DateTime TripOffsetDate { get; set; }
    public int SupplierId { get; set; }
    [JsonIgnore]
    public User? Supplier { get; set; }
    public List<OrderModel> Orders { get; set; } = new();
    public required TripCapacity Capacity { get; set; }

}
