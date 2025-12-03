using GrocerBuddyApi.Controllers;

public class BuddyTripControllerUnitTest
{
    [Fact]
    public async Task PostTrip_WithValidPayload_PersistsTripAndReturnsCreated()
    {
        using var context = TestDatabase.Create();
        var controller = new BuddyTripController(context);

        var trip = new TripModel
        {
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(1),
            Supplier = new User
            {
                FirstName = "Test",
                LastName = "Supplier",
                Email = "trip-supplier@test.com",
                Password = "hashed",
                Role = UserRole.Supplier
            },
            Capacity = new TripCapacity
            {
                SmallCapacity = 1,
                MediumCapacity = 2,
                LargeCapacity = 0
            }
        };

        var result = await controller.PostTrip(trip);

        var created = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(nameof(BuddyTripController.GetById), created.ActionName);

        var saved = context.Trips.Single();
        Assert.Equal(trip.TripId, saved.TripId);
        Assert.Equal(trip.Status, saved.Status);
        Assert.Equal("trip-supplier@test.com", saved.Supplier.Email);
        Assert.Equal(1, saved.Capacity.SmallCapacity);
        Assert.Equal(2, saved.Capacity.MediumCapacity);
    }

    [Fact]
    public async Task PostTrip_WithNullBody_ReturnsBadRequest()
    {
        using var context = TestDatabase.Create();
        var controller = new BuddyTripController(context);

        var result = await controller.PostTrip(null!);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        var payload = badRequest.Value?.ToString() ?? string.Empty;
        Assert.Contains("request body is required", payload, StringComparison.OrdinalIgnoreCase);
        Assert.Empty(context.Trips);
    }
}
