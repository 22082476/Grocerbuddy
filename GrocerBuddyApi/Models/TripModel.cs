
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
    public TripStatus Status { get; set; } = TripStatus.Open;
    public DateTime TripStartDate { get; set; }
    public DateTime TripOffsetDate { get; set; }
    public required User Supplier { get; set; }
    public List<OrderModel> Orders { get; set; } = new();
    public List<OrderModel> PendingOrders { get; set; } = new();
    public required TripCapacity Capacity { get; set; }

}
