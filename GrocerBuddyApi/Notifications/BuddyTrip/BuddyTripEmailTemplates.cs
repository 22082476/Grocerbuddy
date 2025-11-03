using System;
using System.Globalization;
using System.Text.Encodings.Web;

namespace GrocerBuddyApi.Notifications.BuddyTrips;

internal static class BuddyTripEmailTemplates
{
    // make the email that goes to the requester
    public static (string Subject, string Html) ForRequester(BuddyTrip buddyTrip, string linkBase)
    {
        var requester = buddyTrip.Requester!;
        var supplier = buddyTrip.Supplier!;
        var townName = buddyTrip.Town?.TownName ?? requester.TownModel?.TownName ?? "your town";
        var progress = buddyTrip.Progress.ToString();

        var supermarket = string.IsNullOrWhiteSpace(supplier.Supermarket)
            ? "not provided"
            : HtmlEncoder.Default.Encode(supplier.Supermarket);

        var deliveryDate = supplier.RequestedDateTime == default
            ? "to be scheduled"
            : supplier.RequestedDateTime.ToString("MMMM dd, yyyy 'at' HH:mm", CultureInfo.InvariantCulture);

        var link = BuildLink(linkBase, buddyTrip.Id);
        var subject = $"GrocerBuddy Update: Buddy Trip #{buddyTrip.Id} {progress}";
        var html = $"""
            <p>hi {HtmlEncoder.Default.Encode(requester.Name)},</p>
            <p>your grocer buddy {HtmlEncoder.Default.Encode(supplier.Name)} is now {progress.ToLowerInvariant()} for {HtmlEncoder.Default.Encode(townName)}.</p>
            <p><strong>supermarket:</strong> {supermarket}<br/><strong>time:</strong> {HtmlEncoder.Default.Encode(deliveryDate)}</p>
            <p>track your trip: <a href="{link}">{link}</a></p>
            <p>buddy trip id: {buddyTrip.Id}</p>
            """;

        return (subject, html);
    }

    // make the email that goes to the supplier
    public static (string Subject, string Html) ForSupplier(BuddyTrip buddyTrip, string linkBase)
    {
        var requester = buddyTrip.Requester!;
        var supplier = buddyTrip.Supplier!;
        var townName = buddyTrip.Town?.TownName ?? supplier.TownModel?.TownName ?? "their town";
        var progress = buddyTrip.Progress.ToString();

        var needsSummary = string.IsNullOrWhiteSpace(requester.Needs)
            ? "no details provided"
            : HtmlEncoder.Default.Encode(requester.Needs);

        var link = BuildLink(linkBase, buddyTrip.Id);
        var subject = $"GrocerBuddy Update: Buddy Trip #{buddyTrip.Id} {progress}";
        var html = $"""
            <p>hi {HtmlEncoder.Default.Encode(supplier.Name)},</p>
            <p>you have been paired with {HtmlEncoder.Default.Encode(requester.Name)} in {HtmlEncoder.Default.Encode(townName)}.</p>
            <p><strong>request summary:</strong> {needsSummary}</p>
            <p>review the match: <a href="{link}">{link}</a></p>
            <p>buddy trip id: {buddyTrip.Id}</p>
            """;

        return (subject, html);
    }

    // clean the url so the link always works
    private static string BuildLink(string linkBase, int buddyTripId)
    {
        var baseUrl = string.IsNullOrWhiteSpace(linkBase)
            ? "https://grocerbuddy.eu/buddy"
            : linkBase.TrimEnd('/');

        if (baseUrl.StartsWith("http://", StringComparison.OrdinalIgnoreCase) ||
            baseUrl.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
        {
            return $"{baseUrl}/{buddyTripId}";
        }

        return $"https://{baseUrl.TrimStart('/')}/{buddyTripId}";
    }
}
