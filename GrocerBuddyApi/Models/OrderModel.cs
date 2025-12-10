
public class OrderModel
{
    public int OrderId { get; set;}
    
    // Foreign Keys
    public int RequesterId { get; set; }
    public int TownId { get; set; }
    public int? TripId { get; set; }
    
    // Navigation Properties
    public User Requester { get; set; } = null!;
    public TownModel Town { get; set; } = null!;
    public List<ProductModel> Products { get; set; } = new();
    public TripModel? Trip { get; set; } = null;
}