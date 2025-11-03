using System;
using System.Threading;
using System.Threading.Tasks;
using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Services.Email;
using Microsoft.Extensions.Configuration;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace GrocerBuddyApi.Notifications.BuddyTrips;

public sealed class BuddyTripNotificationService(
    ApplicationDbContext context,
    IEmailService emailService,
    IConfiguration configuration,
    IMemoryCache cache) : IBuddyTripNotificationService
{
    private readonly string _linkBase = configuration["BUDDYTRIP_BASE_URL"] ??
                                        Environment.GetEnvironmentVariable("BUDDYTRIP_BASE_URL") ??
                                        "https://grocerbuddy.eu/buddy";
    private static readonly TimeSpan ThrottleWindow = TimeSpan.FromMinutes(1);

    public async Task NotifyProgressChangedAsync(int buddyTripId, CancellationToken cancellationToken = default)
    {
        if (IsThrottled(buddyTripId)) return;

        var buddyTrip = await context.BuddyTrips
            .Include(bt => bt.Requester)
                .ThenInclude(r => r.TownModel)
            .Include(bt => bt.Supplier)
            .Include(bt => bt.Town)
            .FirstOrDefaultAsync(bt => bt.Id == buddyTripId, cancellationToken);

        if (buddyTrip is null) return;
        if (buddyTrip.Requester is null || buddyTrip.Supplier is null) return;

        var (requesterSubject, requesterHtml) = BuddyTripEmailTemplates.ForRequester(buddyTrip, _linkBase);
        var (supplierSubject, supplierHtml) = BuddyTripEmailTemplates.ForSupplier(buddyTrip, _linkBase);

        await Task.WhenAll(
            emailService.SendAsync(
                new SendEmailRequest(buddyTrip.Requester.Email, requesterSubject, requesterHtml),
                cancellationToken),
            emailService.SendAsync(
                new SendEmailRequest(buddyTrip.Supplier.Email, supplierSubject, supplierHtml),
                cancellationToken)
        );

        // remember this send so we delay the next one
        RegisterNotification(buddyTrip.Id);
    }

    private bool IsThrottled(int buddyTripId)
    {
        var key = CacheKey(buddyTripId);
        return cache.TryGetValue<DateTime>(key, out var lastSent) &&
               DateTime.UtcNow - lastSent < ThrottleWindow;
    }

    private void RegisterNotification(int buddyTripId)
    {
        var key = CacheKey(buddyTripId);
        cache.Set(key, DateTime.UtcNow, ThrottleWindow);
    }

    private static string CacheKey(int buddyTripId) => $"buddytrip-notify-{buddyTripId}";
}
