using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Models;

public enum ProductCategory
{
    Small,
    Medium,
    Large
}
public class ProductModel
{
    [Required]
    public int Id { get; set; }
    [Required]
    public int OrderId { get; set; }
    [Required]
    public required string Name { get; set; }
    public string? Description { get; set; }
    [Required]
    public ProductCategory Category { get; set; }
    [Required]
    public int Quantity { get; set; } = 1;
    public OrderModel Order { get; set; } = null!;
}
