using GrocerBuddyApi.Models;
using Microsoft.EntityFrameworkCore;

namespace GrocerBuddyApi.Services;

public class TripAutoCloseService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<TripAutoCloseService> _logger;
    private readonly TimeSpan _checkInterval = TimeSpan.FromMinutes(5);

    public TripAutoCloseService(
        IServiceProvider serviceProvider,
        ILogger<TripAutoCloseService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("TripAutoCloseService started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CloseExpiredTripsAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while auto-closing trips");
            }

            await Task.Delay(_checkInterval, stoppingToken);
        }

        _logger.LogInformation("TripAutoCloseService stopped");
    }

    private async Task CloseExpiredTripsAsync(CancellationToken cancellationToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        var now = DateTime.UtcNow;

        var expiredTrips = await context.Trips
            .Where(t => (t.Status == TripStatus.Open || t.Status == TripStatus.Pending) && t.TripOffsetDate <= now)
            .ToListAsync(cancellationToken);

        if (expiredTrips.Count == 0)
        {
            return;
        }

        foreach (var trip in expiredTrips)
        {
            trip.Status = TripStatus.Closed;
            _logger.LogInformation(
                "Auto-closed trip {TripId} (offset date: {OffsetDate})",
                trip.TripId,
                trip.TripOffsetDate);
        }

        await context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Auto-closed {Count} expired trip(s)",
            expiredTrips.Count);
    }
}
