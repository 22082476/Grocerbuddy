using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Controllers;
using ControllersUnitTest.Helpers;
using Xunit;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using System.Threading;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using System;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class OrderControllerUnitTest
{
    private static ApplicationDbContext CreateContext()
    {
        var context = TestDatabase.Create();
        context.Orders.RemoveRange(context.Orders);
        context.Products.RemoveRange(context.Products);
        context.Trips.RemoveRange(context.Trips);
        context.Users.RemoveRange(context.Users);
        context.TownModel.RemoveRange(context.TownModel);
        context.SaveChanges();
        return context;
    }

    [Fact]
    public async Task CreateOrder_WithValidData_CreatesOrderAndProducts()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Amsterdam" };
        context.TownModel.Add(town);
        var requester = new User
        {
            FirstName = "Test",
            LastName = "Requester",
            Email = "requester@test.com",
            Password = "hashed",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Amsterdam",
            Province = "NH",
            PostalCode = "1000AA"
        };
        context.Users.Add(requester);
        context.SaveChanges();

        var dto = new OrderController.CreateOrderDto
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            Products = new List<OrderController.ProductDto>
            {
                new() { Name = "Milk", Category = ProductCategory.Small, Quantity = 2 },
                new() { Name = "Bread", Category = ProductCategory.Medium, Quantity = 1 }
            }
        };

        var result = await controller.CreateOrder(dto, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);
        
        var order = context.Orders.Include(o => o.Products).Single();
        Assert.Equal(requester.Id, order.RequesterId);
        Assert.Equal(town.Id, order.TownModelId);
        Assert.Equal(2, order.Products.Count);
        Assert.Contains(order.Products, p => p.Name == "Milk" && p.Quantity == 2);
        Assert.Contains(order.Products, p => p.Name == "Bread" && p.Quantity == 1);
    }

    [Fact]
    public async Task CreateOrder_WithInvalidTown_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var dto = new OrderController.CreateOrderDto
        {
            RequesterId = 1,
            TownModelId = 999, // Non-existent town
            Products = new List<OrderController.ProductDto>
            {
                new() { Name = "Milk", Category = ProductCategory.Small, Quantity = 1 }
            }
        };

        var result = await controller.CreateOrder(dto, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Invalid town.", badRequest.Value);
        Assert.Empty(context.Orders);
    }

    [Fact]
    public async Task CreateOrder_WithTownId_UsesFallback()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Rotterdam" };
        context.TownModel.Add(town);
        var requester = new User
        {
            FirstName = "Test",
            LastName = "User",
            Email = "test@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Rotterdam",
            Province = "ZH",
            PostalCode = "3000AA"
        };
        context.Users.Add(requester);
        context.SaveChanges();

        var dto = new OrderController.CreateOrderDto
        {
            RequesterId = requester.Id,
            TownModelId = 0, // No TownModelId
            TownId = town.Id, // Using fallback TownId
            Products = new List<OrderController.ProductDto>
            {
                new() { Name = "Eggs", Category = ProductCategory.Small, Quantity = 12 }
            }
        };

        var result = await controller.CreateOrder(dto, CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var order = context.Orders.Single();
        Assert.Equal(town.Id, order.TownModelId);
    }

    [Fact]
    public async Task GetOrderById_WithExistingOrder_ReturnsOrder()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Utrecht" };
        var requester = new User
        {
            FirstName = "Order",
            LastName = "Requester",
            Email = "order@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Utrecht",
            Province = "UT",
            PostalCode = "3500AA"
        };
        context.TownModel.Add(town);
        context.Users.Add(requester);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            Products = new List<ProductModel>
            {
                new() { Name = "Cheese", Category = ProductCategory.Medium, Quantity = 1 }
            }
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var result = await controller.GetOrderById(order.OrderId);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var returnedOrder = Assert.IsType<OrderModel>(okResult.Value);
        Assert.Equal(order.OrderId, returnedOrder.OrderId);
        Assert.NotNull(returnedOrder.Requester);
        Assert.NotNull(returnedOrder.Products);
    }

    [Fact]
    public async Task GetOrderById_WithNonExistentOrder_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var result = await controller.GetOrderById(999);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task GetPendingOrdersForTrip_ReturnsPendingOrdersOnly()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Den Haag" };
        var requester = new User
        {
            FirstName = "Pending",
            LastName = "Requester",
            Email = "pending@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Den Haag",
            Province = "ZH",
            PostalCode = "2500AA"
        };
        var supplier = new User
        {
            FirstName = "Trip",
            LastName = "Supplier",
            Email = "supplier@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        context.TownModel.Add(town);
        context.Users.AddRange(requester, supplier);
        context.SaveChanges();

        var trip = new TripModel
        {
            SupplierId = supplier.Id,
            TownModelId = town.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "TestMarket",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var pendingOrder = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            TripId = trip.TripId,
            Status = OrderStatus.Pending,
            Products = new List<ProductModel>
            {
                new() { Name = "Oil", Category = ProductCategory.Small, Quantity = 1 }
            }
        };
        var acceptedOrder = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            TripId = trip.TripId,
            Status = OrderStatus.Accepted
        };
        context.Orders.AddRange(pendingOrder, acceptedOrder);
        context.SaveChanges();

        var result = await controller.GetPendingOrdersForTrip(trip.TripId);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var orders = okResult.Value as IEnumerable<object>;
        Assert.NotNull(orders);
        Assert.Single(orders);
    }

    [Fact]
    public async Task PostPendingOrdersAccept_WithValidOrder_AcceptsOrder()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Eindhoven" };
        var requester = new User
        {
            FirstName = "Accept",
            LastName = "Test",
            Email = "accept@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Eindhoven",
            Province = "NB",
            PostalCode = "5600AA"
        };
        var supplier = new User
        {
            FirstName = "Supplier",
            LastName = "Test",
            Email = "sup@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        context.TownModel.Add(town);
        context.Users.AddRange(requester, supplier);
        context.SaveChanges();

        var trip = new TripModel
        {
            SupplierId = supplier.Id,
            TownModelId = town.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "TestMarket",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            TripId = trip.TripId,
            Status = OrderStatus.Pending
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var result = await controller.PostPendingOrdersAccept(order.OrderId);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var updatedOrder = context.Orders.Find(order.OrderId);
        Assert.Equal(OrderStatus.Accepted, updatedOrder!.Status);
    }

    [Fact]
    public async Task PostPendingOrdersAccept_WithNonExistentOrder_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var result = await controller.PostPendingOrdersAccept(999);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task PostPendingOrdersDecline_WithValidOrder_DeclinesOrder()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Groningen" };
        var requester = new User
        {
            FirstName = "Decline",
            LastName = "Test",
            Email = "decline@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Groningen",
            Province = "GR",
            PostalCode = "9700AA"
        };
        var supplier = new User
        {
            FirstName = "Supplier",
            LastName = "Decline",
            Email = "supdec@test.com",
            Password = "hash",
            Role = UserRole.Supplier
        };
        context.TownModel.Add(town);
        context.Users.AddRange(requester, supplier);
        context.SaveChanges();

        var trip = new TripModel
        {
            SupplierId = supplier.Id,
            TownModelId = town.Id,
            TripStartDate = DateTime.UtcNow,
            TripOffsetDate = DateTime.UtcNow.AddHours(2),
            Supermarket = "TestMarket",
            Status = TripStatus.Open,
            Capacity = new TripCapacity { SmallCapacity = 10, MediumCapacity = 5, LargeCapacity = 2 }
        };
        context.Trips.Add(trip);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            TripId = trip.TripId,
            Status = OrderStatus.Pending
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var result = await controller.PostPendingOrdersDecline(order.OrderId, CancellationToken.None);

        var okResult = Assert.IsType<OkResult>(result);
        var updatedOrder = context.Orders.Find(order.OrderId);
        Assert.Equal(OrderStatus.Declined, updatedOrder!.Status);
    }

    [Fact]
    public async Task UpdateOrder_WithValidData_UpdatesOrder()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var town = new TownModel { TownName = "Haarlem" };
        var requester = new User
        {
            FirstName = "Update",
            LastName = "Test",
            Email = "update@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Haarlem",
            Province = "NH",
            PostalCode = "2000AA"
        };
        context.TownModel.Add(town);
        context.Users.Add(requester);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id,
            Status = OrderStatus.Pending
        };
        context.Orders.Add(order);
        context.SaveChanges();

        order.Status = OrderStatus.Accepted;
        var result = await controller.UpdateOrder(order.OrderId, order, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
        var updated = context.Orders.Find(order.OrderId);
        Assert.Equal(OrderStatus.Accepted, updated!.Status);
    }

    [Fact]
    public async Task UpdateOrder_WithMismatchedId_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new OrderController(context);

        var order = new OrderModel { OrderId = 1, RequesterId = 1, TownModelId = 1 };

        var result = await controller.UpdateOrder(999, order, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("komen niet overeen", badRequest.Value!.ToString()!);
    }
}
