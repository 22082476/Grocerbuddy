using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Controllers;
using ControllersUnitTest.Helpers;
using Xunit;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using System.Threading;
using System.Threading.Tasks;
using System.Linq;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class ProductControllerUnitTest
{
    private static ApplicationDbContext CreateContext()
    {
        var context = TestDatabase.Create();
        context.Products.RemoveRange(context.Products);
        context.Orders.RemoveRange(context.Orders);
        context.SaveChanges();
        return context;
    }

    [Fact]
    public async Task CreateProduct_WithValidData_CreatesProduct()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);

        var town = new TownModel { TownName = "Amsterdam" };
        var requester = new User
        {
            FirstName = "Test",
            LastName = "User",
            Email = "test@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Amsterdam",
            Province = "NH",
            PostalCode = "1000AA"
        };
        context.TownModel.Add(town);
        context.Users.Add(requester);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var product = new ProductModel
        {
            OrderId = order.OrderId,
            Name = "Test Product",
            Description = "A test product",
            Category = ProductCategory.Medium,
            Quantity = 3
        };

        var result = await controller.CreateProduct(product, CancellationToken.None);

        var createdResult = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(nameof(ProductController.GetProductById), createdResult.ActionName);
        
        var savedProduct = context.Products.Single();
        Assert.Equal("Test Product", savedProduct.Name);
        Assert.Equal("A test product", savedProduct.Description);
        Assert.Equal(ProductCategory.Medium, savedProduct.Category);
        Assert.Equal(3, savedProduct.Quantity);
    }

    [Fact]
    public async Task CreateProduct_WithInvalidModelState_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);
        controller.ModelState.AddModelError("Name", "Name is required");

        var product = new ProductModel
        {
            OrderId = 1,
            Name = "",
            Category = ProductCategory.Small,
            Quantity = 1
        };

        var result = await controller.CreateProduct(product, CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Products);
    }

    [Fact]
    public async Task GetProductById_WithExistingProduct_ReturnsProduct()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);

        var town = new TownModel { TownName = "Rotterdam" };
        var requester = new User
        {
            FirstName = "Product",
            LastName = "Getter",
            Email = "getter@test.com",
            Password = "hash",
            Role = UserRole.Receiver,
            AddressLine1 = "Street 1",
            City = "Rotterdam",
            Province = "ZH",
            PostalCode = "3000AA"
        };
        context.TownModel.Add(town);
        context.Users.Add(requester);
        context.SaveChanges();

        var order = new OrderModel
        {
            RequesterId = requester.Id,
            TownModelId = town.Id
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var product = new ProductModel
        {
            OrderId = order.OrderId,
            Name = "Milk",
            Category = ProductCategory.Small,
            Quantity = 2
        };
        context.Products.Add(product);
        context.SaveChanges();

        var result = await controller.GetProductById(product.Id);

        var okResult = Assert.IsType<OkObjectResult>(result);
        var returnedProduct = Assert.IsType<ProductModel>(okResult.Value);
        Assert.Equal(product.Id, returnedProduct.Id);
        Assert.Equal("Milk", returnedProduct.Name);
    }

    [Fact]
    public async Task GetProductById_WithNonExistentProduct_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);

        var result = await controller.GetProductById(999);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task UpdateProduct_WithValidData_UpdatesProduct()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);

        var town = new TownModel { TownName = "Utrecht" };
        var requester = new User
        {
            FirstName = "Update",
            LastName = "Tester",
            Email = "update@test.com",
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
            TownModelId = town.Id
        };
        context.Orders.Add(order);
        context.SaveChanges();

        var product = new ProductModel
        {
            OrderId = order.OrderId,
            Name = "Old Product",
            Category = ProductCategory.Small,
            Quantity = 1
        };
        context.Products.Add(product);
        context.SaveChanges();

        product.Name = "Updated Product";
        product.Quantity = 5;
        var result = await controller.UpdateProduct(product.Id, product, CancellationToken.None);

        Assert.IsType<NoContentResult>(result);
        var updated = context.Products.Find(product.Id);
        Assert.Equal("Updated Product", updated!.Name);
        Assert.Equal(5, updated.Quantity);
    }

    [Fact]
    public async Task UpdateProduct_WithMismatchedId_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);

        var product = new ProductModel
        {
            Id = 1,
            OrderId = 1,
            Name = "Test",
            Category = ProductCategory.Small
        };

        var result = await controller.UpdateProduct(999, product, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("komen niet overeen", badRequest.Value!.ToString()!);
    }

    [Fact]
    public async Task UpdateProduct_WithNonExistentProduct_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new ProductController(context);

        var product = new ProductModel
        {
            Id = 999,
            OrderId = 1,
            Name = "Non-existent",
            Category = ProductCategory.Large
        };

        var result = await controller.UpdateProduct(999, product, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result);
    }
}
