
public enum ProductCategory
{
    Small,
    Medium,
    Large
}
public class ProductModel
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public ProductCategory Category { get; set; }
    public int Quantity { get; set; } = 1;
    public OrderModel Order { get; set; } = null!;
}
