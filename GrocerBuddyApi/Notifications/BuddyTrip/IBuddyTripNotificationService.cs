using System.Threading;
using System.Threading.Tasks;

namespace GrocerBuddyApi.Notifications.BuddyTrips;

public interface IBuddyTripNotificationService
{
    // send an update email to both people on a trip
    Task NotifyProgressChangedAsync(int buddyTripId, CancellationToken cancellationToken = default);
}
