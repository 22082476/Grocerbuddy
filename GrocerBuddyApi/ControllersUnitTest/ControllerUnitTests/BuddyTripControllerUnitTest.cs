using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Controllers;
using ControllersUnitTest.Helpers;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using System.Threading;
using System.Threading.Tasks;
using System.Linq;
using System;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class BuddyTripControllerUnitTest
{
    [Fact]
    public async Task PostTrip_WithValidPayload_PersistsTripAndReturnsCreated()
    {
        using var context = TestDatabase.Create();
        var controller = new BuddyTripController(context);

        // Create and save supplier first
        var supplier = new User
        {
            FirstName = "Test",
            LastName = "Supplier",
            Email = "trip-supplier@test.com",
            Password = "hashed",
            Role = UserRole.Supplier
        };
        context.Users.Add(supplier);
        context.SaveChanges();

        var town = context.TownModel.First();

        var trip = new TripModel
        {
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(1),
            SupplierId = supplier.Id,
            TownModelId = town.Id,
            Supermarket = "Test Market",
            Capacity = new TripCapacity
            {
                SmallCapacity = 1,
                MediumCapacity = 2,
                LargeCapacity = 0
            }
        };

        var result = await controller.PostTrip(trip, CancellationToken.None);

        // Controller returns ObjectResult with StatusCode 201
        var objectResult = Assert.IsType<ObjectResult>(result);
        Assert.Equal(201, objectResult.StatusCode);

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

        var result = await controller.PostTrip(null!, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        var payload = badRequest.Value?.ToString() ?? string.Empty;
        Assert.Contains("request body is required", payload, StringComparison.OrdinalIgnoreCase);
        Assert.Empty(context.Trips);
    }
}
