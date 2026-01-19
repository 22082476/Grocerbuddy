using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Models;

public class OrderModel
{
    [Required]
    public int OrderId { get; set; }
    [Required]
    public int RequesterId { get; set; }
    public int? TripId { get; set; }
    [Required]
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
