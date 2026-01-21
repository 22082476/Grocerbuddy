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

    [Fact]
    public async Task GetPendingOrder_WithExistingOrder_ReturnsOrder()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Amsterdam" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@test.com", Password = "h", Role = UserRole.Receiver, AddressLine1 = "Street 1", City = "Amsterdam", Province = "NH", PostalCode = "1000AA" };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TripId = trip.TripId,
            TownModelId = town.Id,
            Status = OrderStatus.Pending,
            Products = new List<ProductModel> { new() { Name = "Test", Category = ProductCategory.Small, Quantity = 1 } }
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var result = await controller.GetPendingOrder(trip.TripId, requester.Id, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);
    }

    [Fact]
    public async Task GetPendingOrder_WithNoOrder_ReturnsNoContent()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Utrecht" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@test.com", Password = "h", Role = UserRole.Receiver, AddressLine1 = "Street 1", City = "Utrecht", Province = "UT", PostalCode = "3500AA" };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity()
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var result = await controller.GetPendingOrder(trip.TripId, requester.Id, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
    }

    [Fact]
    public async Task GetPendingOrder_WithInvalidRequesterId_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var result = await controller.GetPendingOrder(1, 0, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("RequesterId is required.", badRequest.Value);
    }

    [Fact]
    public async Task UpsertPendingOrder_CreatesNewOrder_WhenNoneExists()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Rotterdam" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@test.com", Password = "h", Role = UserRole.Receiver, AddressLine1 = "Street 1", City = "Rotterdam", Province = "ZH", PostalCode = "3000AA" };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var request = new AcceptTripRequest
        {
            RequesterId = requester.Id,
            Products = new List<AcceptTripProduct> { new() { Name = "Milk", Category = ProductCategory.Small, Quantity = 2 } }
        };

        var result = await controller.UpsertPendingOrder(trip.TripId, request, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var order = context.Orders.Single();
        Assert.Equal(OrderStatus.Pending, order.Status);
        Assert.Single(order.Products);
    }

    [Fact]
    public async Task UpsertPendingOrder_DeletesOrder_WhenProductsEmpty()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Delft" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@test.com", Password = "h", Role = UserRole.Receiver, AddressLine1 = "Street 1", City = "Delft", Province = "ZH", PostalCode = "2600AA" };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TripId = trip.TripId,
            TownModelId = town.Id,
            Status = OrderStatus.Pending,
            Products = new List<ProductModel> { new() { Name = "Test", Category = ProductCategory.Small, Quantity = 1 } }
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var request = new AcceptTripRequest { RequesterId = requester.Id, Products = new List<AcceptTripProduct>() };

        var result = await controller.UpsertPendingOrder(trip.TripId, request, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
        Assert.Empty(context.Orders);
    }

    [Fact]
    public async Task GetTripsBySupplier_WithSupplierTrips_ReturnsTrips()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Leiden" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        context.TownModel.Add(town);
        context.Users.Add(supplier);
        context.SaveChanges();

        var trip1 = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market A",
            Status = TripStatus.Open,
            Capacity = new TripCapacity()
        };
        var trip2 = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow.AddDays(1),
            TripOffsetDate = DateTime.UtcNow.AddDays(1).AddHours(2),
            Supermarket = "Market B",
            Status = TripStatus.Closed,
            Capacity = new TripCapacity()
        };
        context.Trips.AddRange(trip1, trip2);
        context.SaveChanges();

        var result = await controller.GetTripsBySupplier(supplier.Id, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var trips = okResult.Value as IEnumerable<object>;
        Assert.NotNull(trips);
        Assert.Equal(2, trips.Count());
    }

    [Fact]
    public async Task GetTripsBySupplier_WithNoTrips_ReturnsEmpty()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        context.Users.Add(supplier);
        context.SaveChanges();

        var result = await controller.GetTripsBySupplier(supplier.Id, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var trips = okResult.Value as IEnumerable<object>;
        Assert.NotNull(trips);
        Assert.Empty(trips);
    }

    [Fact]
    public async Task Accept_WithInsufficientCapacity_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Haarlem" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@test.com", Password = "h", Role = UserRole.Receiver, AddressLine1 = "Street 1", City = "Haarlem", Province = "NH", PostalCode = "2000AA" };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 1, MediumCapacity = 1, LargeCapacity = 1 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var request = new AcceptTripRequest
        {
            RequesterId = requester.Id,
            Products = new List<AcceptTripProduct> { new() { Name = "Milk", Category = ProductCategory.Small, Quantity = 10 } } // Exceeds capacity
        };

        var result = await controller.Accept(trip.TripId, request, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("exceed", badRequest.Value!.ToString()!, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Accept_WithNoProducts_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Eindhoven" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { FirstName = "R", LastName = "R", Email = "r@test.com", Password = "h", Role = UserRole.Receiver, AddressLine1 = "Street 1", City = "Eindhoven", Province = "NB", PostalCode = "5600AA" };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity()
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var request = new AcceptTripRequest { RequesterId = requester.Id, Products = new List<AcceptTripProduct>() };

        var result = await controller.Accept(trip.TripId, request, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("At least one product is required.", badRequest.Value);
    }

    [Fact]
    public async Task Accept_WithTripNotFound_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var request = new AcceptTripRequest
        {
            RequesterId = 1,
            Products = new List<AcceptTripProduct> { new() { Name = "Test", Category = ProductCategory.Small, Quantity = 1 } }
        };

        var result = await controller.Accept(999, request, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Accept_WithRequesterNotFound_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Groningen" };
        var supplier = new User { FirstName = "S", LastName = "S", Email = "s@test.com", Password = "h", Role = UserRole.Supplier };
        context.TownModel.Add(town);
        context.Users.Add(supplier);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var request = new  AcceptTripRequest
        {
            RequesterId = 999, // Non-existent
            Products = new List<AcceptTripProduct> { new() { Name = "Test", Category = ProductCategory.Small, Quantity = 1 } }
        };

        var result = await controller.Accept(trip.TripId, request, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("Requester", badRequest.Value!.ToString()!);
    }

    [Fact]
    public async Task Accept_WithInvalidModelState_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new TripController(context);
        controller.ModelState.AddModelError("Products", "Products are required");

        var request = new AcceptTripRequest { RequesterId = 1, Products = new List<AcceptTripProduct>() };

        var result = await controller.Accept(1, request, CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task UpsertPendingOrder_WithTripNotFound_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var request = new AcceptTripRequest
        {
            RequesterId = 1,
            Products = new List<AcceptTripProduct> { new() { Name = "Test", Category = ProductCategory.Small, Quantity = 1 } }
        };

        var result = await controller.UpsertPendingOrder(999, request, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task CancelTrip_BySupplier_ReopensOrders()
    {
        using var context = CreateContext();
        var controller = new TripController(context);

        var town = new TownModel { TownName = "Utrecht" };
        var supplier = new User { Id = 1, FirstName = "S", LastName = "S", Email = "s@t.com", Password = "h", Role = UserRole.Supplier };
        var requester = new User { Id = 2, FirstName = "R", LastName = "R", Email = "r@t.com", Password = "h", Role = UserRole.Requester };
        context.TownModel.Add(town);
        context.Users.AddRange(supplier, requester);
        context.SaveChanges();

        var trip = new TripModel
        {
            TownModelId = town.Id,
            SupplierId = supplier.Id,
            TripStartDate = DateTime.UtcNow.AddHours(2),
            TripOffsetDate = DateTime.UtcNow.AddHours(3),
            Supermarket = "Market",
            Status = TripStatus.Open,
            Capacity = new TripCapacity()
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var order1 = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            TripId = trip.TripId,
            Status = OrderStatus.Accepted,
            Products = new List<ProductModel> { new() { Name = "P", Quantity = 1 } }
        };
        var order2 = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            TripId = trip.TripId,
            Status = OrderStatus.Pending,
            Products = new List<ProductModel> { new() { Name = "Q", Quantity = 1 } }
        };
        context.Orders.AddRange(order1, order2);
        context.SaveChanges();

        var result = await controller.CancelTrip(trip.TripId, supplier.Id, CancellationToken.None);

        Assert.IsType<OkObjectResult>(result);
        var updatedTrip = context.Trips.Find(trip.TripId);
        Assert.Equal(TripStatus.Cancelled, updatedTrip!.Status);

        var updatedOrders = context.Orders.Where(o => o.RequesterId == requester.Id).ToList();
        Assert.All(updatedOrders, o =>
        {
            Assert.Null(o.TripId);
            Assert.Equal(OrderStatus.Pending, o.Status);
        });
    }
}
