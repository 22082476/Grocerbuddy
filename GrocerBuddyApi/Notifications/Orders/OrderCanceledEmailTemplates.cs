using System.Collections.Generic;
using System.Globalization;
using System.Text;
using System.Text.Encodings.Web;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Notifications;

namespace GrocerBuddyApi.Notifications.Orders;

internal static class OrderCanceledEmailTemplates
{
    public static (string Subject, string Html) ForRequester(
        OrderModel order,
        TripModel trip,
        string supplierName,
        bool canceledByRequester)
    {
        var requesterName = BuildPersonName(order.Requester);
        var safeSupplier = HtmlEncoder.Default.Encode(string.IsNullOrWhiteSpace(supplierName) ? "your buddy" : supplierName);
        var tripDate = HtmlEncoder.Default.Encode(FormatTripDate(trip.TripStartDate));
        var tripLabel = HtmlEncoder.Default.Encode(BuildTripLabel(trip));
        var productsTable = BuildProductsTable(order.Products);

        var headline = canceledByRequester
            ? "You canceled your order"
            : $"{safeSupplier} canceled your order";

        var detail = canceledByRequester
            ? "You canceled your order for this trip."
            : "Your buddy canceled your order for this trip. We apologize for the inconvenience.";

        var warning = canceledByRequester
            ? "<p style=\"margin:0 0 12px 0;color:#b45309;\">Repeated cancellations may result in your account being disabled.</p>"
            : string.Empty;

        var body = $"""
        <p style="margin:0 0 12px 0;">Hi {requesterName},</p>
        <p style="margin:0 0 12px 0;"><strong>{headline}</strong></p>
        <p style="margin:0 0 12px 0;">{detail}</p>
        <p style="margin:0 0 12px 0;">Trip: {tripLabel} on {tripDate}.</p>
        {warning}
        {productsTable}
        <p style="margin:16px 0 0 0;">Team GrocerBuddy</p>
        """;

        var html = EmailTemplateLayout.Wrap("Order Canceled", body);
        return ("Your GrocerBuddy order was canceled", html);
    }

    public static (string Subject, string Html) ForSupplier(
        OrderModel order,
        TripModel trip,
        User supplier,
        bool canceledBySupplier)
    {
        var supplierName = BuildPersonName(supplier);
        var requesterName = BuildPersonName(order.Requester);
        var tripDate = HtmlEncoder.Default.Encode(FormatTripDate(trip.TripStartDate));
        var tripLabel = HtmlEncoder.Default.Encode(BuildTripLabel(trip));
        var productsTable = BuildProductsTable(order.Products);
        var requesterAddress = BuildAddress(order.Requester);

        var headline = canceledBySupplier
            ? "You canceled an order"
            : $"{requesterName} canceled their order";

        var detail = canceledBySupplier
            ? "You canceled this order."
            : "Your buddy canceled their order. We apologize for the inconvenience.";

        var warning = canceledBySupplier
            ? "<p style=\"margin:0 0 12px 0;color:#b45309;\">Repeated cancellations may result in your account being disabled.</p>"
            : string.Empty;

        var body = $"""
        <p style="margin:0 0 12px 0;">Hi {supplierName},</p>
        <p style="margin:0 0 12px 0;"><strong>{headline}</strong></p>
        <p style="margin:0 0 12px 0;">{detail}</p>
        <p style="margin:0 0 12px 0;">Trip: {tripLabel} on {tripDate}.</p>
        <p style="margin:0 0 12px 0;"><strong>Requester:</strong> {requesterName}</p>
        <p style="margin:0 0 12px 0;"><strong>Address:</strong><br/>{requesterAddress}</p>
        {warning}
        {productsTable}
        <p style="margin:16px 0 0 0;">Team GrocerBuddy</p>
        """;

        var html = EmailTemplateLayout.Wrap("Order Canceled", body);
        return ("A GrocerBuddy order was canceled", html);
    }

    private static string BuildProductsTable(IReadOnlyCollection<ProductModel> products)
    {
        if (products.Count == 0)
        {
            return "<p style=\"margin:0 0 16px 0;\">No products listed.</p>";
        }

        var rows = new StringBuilder();
        foreach (var product in products)
        {
            var name = HtmlEncoder.Default.Encode(product.Name);
            var description = string.IsNullOrWhiteSpace(product.Description)
                ? "-"
                : HtmlEncoder.Default.Encode(product.Description);
            var category = HtmlEncoder.Default.Encode(product.Category.ToString());
            var quantity = product.Quantity.ToString(CultureInfo.InvariantCulture);

            rows.AppendLine($"""
            <tr>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;">{name}</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:center;">{quantity}</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;">{category}</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;">{description}</td>
            </tr>
            """);
        }

        return $"""
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:0 0 16px 0;font-size:14px;">
          <thead>
            <tr style="background:#f3f4f6;">
              <th align="left" style="padding:8px;border-bottom:1px solid #e5e7eb;">Item</th>
              <th align="center" style="padding:8px;border-bottom:1px solid #e5e7eb;">Qty</th>
              <th align="left" style="padding:8px;border-bottom:1px solid #e5e7eb;">Category</th>
              <th align="left" style="padding:8px;border-bottom:1px solid #e5e7eb;">Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows}
          </tbody>
        </table>
        """;
    }

    private static string BuildPersonName(User user)
    {
        var fullName = $"{user.FirstName} {user.LastName}".Trim();
        return HtmlEncoder.Default.Encode(string.IsNullOrWhiteSpace(fullName) ? "there" : fullName);
    }

    private static string BuildAddress(User requester)
    {
        var lines = new List<string>();

        if (!string.IsNullOrWhiteSpace(requester.AddressLine1))
        {
            lines.Add(HtmlEncoder.Default.Encode(requester.AddressLine1.Trim()));
        }

        if (!string.IsNullOrWhiteSpace(requester.AddressLine2))
        {
            lines.Add(HtmlEncoder.Default.Encode(requester.AddressLine2.Trim()));
        }

        var cityParts = new List<string>();
        if (!string.IsNullOrWhiteSpace(requester.City))
        {
            cityParts.Add(requester.City.Trim());
        }
        if (!string.IsNullOrWhiteSpace(requester.Province))
        {
            cityParts.Add(requester.Province.Trim());
        }
        if (!string.IsNullOrWhiteSpace(requester.PostalCode))
        {
            cityParts.Add(requester.PostalCode.Trim());
        }
        if (cityParts.Count > 0)
        {
            lines.Add(HtmlEncoder.Default.Encode(string.Join(", ", cityParts)));
        }

        if (lines.Count == 0)
        {
            return "Address not available";
        }

        return string.Join("<br/>", lines);
    }

    private static string FormatTripDate(DateTime tripDate)
    {
        if (tripDate == default)
        {
            return "to be scheduled";
        }

        return tripDate.ToString("MMMM dd, yyyy 'at' HH:mm 'UTC'", CultureInfo.InvariantCulture);
    }

    private static string BuildTripLabel(TripModel trip)
    {
        var town = string.IsNullOrWhiteSpace(trip.Town?.TownName)
            ? "Unknown town"
            : trip.Town!.TownName;

        var supermarket = string.IsNullOrWhiteSpace(trip.Supermarket)
            ? "Supermarket not provided"
            : trip.Supermarket.Trim();

        return $"{town} - {supermarket}";
    }
}
