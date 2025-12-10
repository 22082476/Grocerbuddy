using System.Collections.Generic;

namespace GrocerBuddyApi.Contracts;

public sealed class PendingOrderResponse
{
    public int OrderId { get; init; }
    public int TripId { get; init; }
    public int RequesterId { get; init; }
    public IReadOnlyList<PendingOrderProduct> Products { get; init; } = new List<PendingOrderProduct>();
}

public sealed class PendingOrderProduct
{
    public int Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string? Description { get; init; }
    public ProductCategory Category { get; init; }
    public int Quantity { get; init; }
}
