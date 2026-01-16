using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Controllers;
using GrocerBuddyApi.Contracts;
using ControllersUnitTest.Helpers;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using System;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class TripControllerUnitTest
{
    private static ApplicationDbContext CreateContext()
    {
        var context = TestDatabase.Create();
        context.Trips.RemoveRange(context.Trips);
        context.Orders.RemoveRange(context.Orders);
        context.Users.RemoveRange(context.Users);
        context.TownModel.RemoveRange(context.TownModel);
        context.SaveChanges();
        return context;
    }

    [Fact]
    public async Task PostTrip_WithValidData_CreatesTrip()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Amsterdam" };
        var supplier = new User
        {
            FirstName = "Trip",
            LastName = "Supplier",
            Email = "trip@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        context.TownModel.Add(town);
        context.Users.Add(supplier);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(3),
            Supermarket = "Albert Heijn",
            Capacity = new TripCapacity
            {
                SmallCapacity = 10,
                MediumCapacity = 5,
                LargeCapacity = 2
            }
        };

        var result = await controller.PostTrip(trip, CancellationToken.None);

        var objectResult = Assert.IsType<ObjectResult>(result);
        Assert.Equal(201, objectResult.StatusCode);
        
        var savedTrip = context.Trips.Single();
        Assert.Equal(town.Id, savedTrip.TownModelId);
        Assert.Equal(supplier.Id, savedTrip.SupplierId);
    }

    [Fact]
    public async Task PostTrip_WithInvalidTown_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var supplier = new User
        {
            FirstName = "Bad",
            LastName = "Trip",
            Email = "bad@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        context.Users.Add(supplier);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = 999, // Non-existent town
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Test Market",
            Capacity = new TripCapacity { SmallCapacity = 1, MediumCapacity = 1, LargeCapacity = 1 }
        };

        var result = await controller.PostTrip(trip, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("not found", badRequest.Value!.ToString()!, StringComparison.OrdinalIgnoreCase);
        Assert.Empty(context.Trips);
    }

    [Fact]
    public async Task GetOpenTrips_ReturnsOnlyOpenTrips()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Utrecht" };
        var supplier = new User
        {
            FirstName = "Open",
            LastName = "Trips",
            Email = "open@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        context.TownModel.Add(town);
        context.Users.Add(supplier);
        context.SaveChanges();

        var openTrip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market A",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 5, MediumCapacity = 3, LargeCapacity = 1 }
        };
        var closedTrip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow.AddDays(-1),
            TripOffsetDate = DateTime.UtcNow,
            Supermarket = "Market B",
            Status = TripStatus.Closed,
            Capacity = new TripCapacity { SmallCapacity = 5, MediumCapacity = 3, LargeCapacity = 1 }
        };
        context.Trips.AddRange(openTrip, closedTrip);
        context.SaveChanges();

        var result = await controller.GetOpenTrips(CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var trips = okResult.Value as IEnumerable<object>;
        Assert.NotNull(trips);
        Assert.Single(trips);
    }

    [Fact]
    public async Task Accept_WithValidRequest_AcceptsTrip()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Groningen" };
        var supplier = new User
        {
            FirstName = "Accept",
            LastName = "Supplier",
            Email = "accept@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        var requester = new User
        {
            FirstName = "Accept",
            LastName = "Requester",
            Email = "req@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Groningen",
            Province = "GR",
            PostalCode = "9700AA"
        };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Test Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var request = new AcceptTripRequest
        {
            RequesterId = requester.Id,
            Products = new List<AcceptTripProduct>
            {
                new() { Name = "Milk", Category = ProductCategory.Small, Quantity = 2 }
            }
        };

        var result = await controller.Accept(trip.TripId, request, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var order = context.Orders.Single();
        Assert.Equal(trip.TripId, order.TripId);
        Assert.Equal(requester.Id, order.RequesterId);
        Assert.Equal(OrderStatus.Pending, order.Status);
        Assert.Single(order.Products);
    }
}
