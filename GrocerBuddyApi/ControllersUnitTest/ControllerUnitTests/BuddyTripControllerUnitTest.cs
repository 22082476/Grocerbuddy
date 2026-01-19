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
        Assert.NotNull(saved.Supplier);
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

    [Fact]
    public async Task GetById_WithExistingTrip_ReturnsTrip()
    {
        using var context = TestDatabase.Create();
        var town = context.TownModel.First();
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@t.com", Password = "p", Role = UserRole.Receiver };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@t.com", Password = "p", Role = UserRole.Supplier };
        context.Users.AddRange(requester, supplier);
        context.SaveChanges();

        var trip = new BuddyTrip
        {
            TownModelId = town.Id,
            Progress = BuddyTripProgress.Unmatched,
            Date = DateTime.UtcNow,
            Requester = new RequesterInputs { Name = "Req Name", Email = "r@t.com", TownModel = town, Needs = "Some needs" },
            Supplier = new SupplierInputs { Name = "Sup Name", Email = "s@t.com", TownModel = town, Supermarket = "Market" }
        };
        context.BuddyTrips.Add(trip);
        context.SaveChanges();

        var controller = new BuddyTripController(context);
        var result = await controller.GetById(trip.Id, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<BuddyTripResponse>(okResult.Value);
        Assert.Equal(trip.Id, response.Id);
    }

    [Fact]
    public async Task GetById_WithNonExistentTrip_ReturnsNotFound()
    {
        using var context = TestDatabase.Create();
        var controller = new BuddyTripController(context);
        var result = await controller.GetById(999, CancellationToken.None);

        var notFound = Assert.IsType<NotFoundObjectResult>(result);
        var payload = notFound.Value?.ToString() ?? string.Empty;
        Assert.Contains("buddy trip not found", payload);
    }

    [Fact]
    public async Task PostTrip_WithNonExistentTown_ReturnsBadRequest()
    {
        using var context = TestDatabase.Create();
        var controller = new BuddyTripController(context);
        var trip = new TripModel 
        { 
            TownModelId = 999, 
            SupplierId = 1,
            Supermarket = "Market",
            Capacity = new TripCapacity()
        };

        var result = await controller.PostTrip(trip, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Town not found.", badRequest.Value);
    }

    [Fact]
    public async Task PostTrip_WithNonExistentSupplier_ReturnsBadRequest()
    {
        using var context = TestDatabase.Create();
        var town = context.TownModel.First();
        var controller = new BuddyTripController(context);
        var trip = new TripModel 
        { 
            TownModelId = town.Id, 
            SupplierId = 999,
            Supermarket = "Market",
            Capacity = new TripCapacity()
        };

        var result = await controller.PostTrip(trip, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Supplier not found.", badRequest.Value);
    }
}
