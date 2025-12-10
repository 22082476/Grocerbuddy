using System.Text.Json.Serialization;

public class OrderModel
{
    public int OrderId { get; set;}
    public int RequesterId { get; set; }
    public User Requester { get; set; } = null!;
    public List<ProductModel> Products { get; set; } = new();
    public TripModel? Trip { get; set; } = null;

    public OrderStatus Status { get; set; } = OrderStatus.Pending;
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum OrderStatus
{
    Pending,
    Accepted,
    Declined
}
