using GrocerBuddyApi.Notifications.BuddyTrips;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class FakeBuddyTripNotificationService : IBuddyTripNotificationService
{
    public List<int> NotifiedTrips { get; } = new();

    public Task NotifyProgressChangedAsync(int buddyTripId, CancellationToken cancellationToken)
    {
        NotifiedTrips.Add(buddyTripId);
        return Task.CompletedTask;
    }
}
