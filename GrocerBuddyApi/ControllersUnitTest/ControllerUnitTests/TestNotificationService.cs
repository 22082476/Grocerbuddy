public class FakeBuddyTripNotificationService : GrocerBuddyApi.Notifications.BuddyTrips.IBuddyTripNotificationService
{
    public List<int> NotifiedTrips { get; } = new();

    public Task NotifyProgressChangedAsync(int buddyTripId, CancellationToken cancellationToken)
    {
        NotifiedTrips.Add(buddyTripId);
        return Task.CompletedTask;
    }
}
