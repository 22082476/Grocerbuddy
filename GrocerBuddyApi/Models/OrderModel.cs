
public class OrderModel
{
    public int OrderId { get; set;}
    public User Requester { get; set; } = null!;
    public List<ProductModel> Products { get; set; } = new();
    public TripModel? Trip { get; set; } = null;
}