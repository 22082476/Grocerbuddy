using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Models;

namespace GrocerBuddyApi.Services;

internal static class OrderCapacityCalculator
{
    internal static (int Small, int Medium, int Large) TallyAcceptedOrders(IEnumerable<OrderModel> orders)
    {
        var small = 0;
        var medium = 0;
        var large = 0;

        foreach (var order in orders)
        {
            if (order.Status != OrderStatus.Accepted)
            {
                continue;
            }

            foreach (var product in order.Products)
            {
                switch (product.Category)
                {
                    case ProductCategory.Small:
                        small += product.Quantity;
                        break;
                    case ProductCategory.Medium:
                        medium += product.Quantity;
                        break;
                    case ProductCategory.Large:
                        large += product.Quantity;
                        break;
                }
            }
        }

        return (small, medium, large);
    }

    internal static bool HasCapacity(TripModel trip, int incomingSmall, int incomingMedium, int incomingLarge)
    {
        var (usedSmall, usedMedium, usedLarge) = TallyAcceptedOrders(trip.Orders);

        var capSmall = trip.Capacity?.SmallCapacity ?? 0;
        var capMedium = trip.Capacity?.MediumCapacity ?? 0;
        var capLarge = trip.Capacity?.LargeCapacity ?? 0;

        var remainingSmall = Math.Max(0, capSmall - usedSmall);
        var remainingMedium = Math.Max(0, capMedium - usedMedium);
        var remainingLarge = Math.Max(0, capLarge - usedLarge);

        return incomingSmall <= remainingSmall && incomingMedium <= remainingMedium && incomingLarge <= remainingLarge;
    }

    internal static (int Small, int Medium, int Large, string? Error) CalculateIncomingVolume(IEnumerable<AcceptTripProduct> products)
    {
        var small = 0;
        var medium = 0;
        var large = 0;

        foreach (var product in products)
        {
            if (string.IsNullOrWhiteSpace(product.Name))
            {
                return (0, 0, 0, "Product name is required.");
            }

            if (product.Quantity <= 0)
            {
                return (0, 0, 0, "Quantity must be at least 1.");
            }

            switch (product.Category)
            {
                case ProductCategory.Small:
                    small += product.Quantity;
                    break;
                case ProductCategory.Medium:
                    medium += product.Quantity;
                    break;
                case ProductCategory.Large:
                    large += product.Quantity;
                    break;
                default:
                    return (0, 0, 0, "Invalid product category.");
            }
        }

        return (small, medium, large, null);
    }

    internal static (int Small, int Medium, int Large, string? Error) CalculateOrderVolume(IEnumerable<ProductModel> products)
    {
        var small = 0;
        var medium = 0;
        var large = 0;

        foreach (var product in products)
        {
            if (string.IsNullOrWhiteSpace(product.Name))
            {
                return (0, 0, 0, "Product name is required.");
            }

            if (product.Quantity <= 0)
            {
                return (0, 0, 0, "Quantity must be at least 1.");
            }

            switch (product.Category)
            {
                case ProductCategory.Small:
                    small += product.Quantity;
                    break;
                case ProductCategory.Medium:
                    medium += product.Quantity;
                    break;
                case ProductCategory.Large:
                    large += product.Quantity;
                    break;
                default:
                    return (0, 0, 0, "Invalid product category.");
            }
        }

        return (small, medium, large, null);
    }
}
