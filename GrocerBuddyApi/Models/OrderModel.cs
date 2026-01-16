using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;
using GrocerBuddyApi.Models;

public class OrderModel
{
    public int OrderId { get; set; }
    public int RequesterId { get; set; }
    public int? TripId { get; set; }
    public int TownModelId { get; set; }

    public User Requester { get; set; } = null!;
    public List<ProductModel> Products { get; set; } = new();
    public TripModel? Trip { get; set; }
    [JsonIgnore]
    public TownModel? Town { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum OrderStatus
{
    Pending,
    Accepted,
    Declined
}
