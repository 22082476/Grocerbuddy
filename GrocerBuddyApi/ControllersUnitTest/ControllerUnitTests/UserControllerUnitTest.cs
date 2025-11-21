using ControllersUnitTest.Helpers;
using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Xunit;

public class UserControllerUnitTest
{
    private static ApplicationDbContext CreateContext()
    {
        var context = TestDatabase.Create();
        context.Users.RemoveRange(context.Users);
        context.SaveChanges();
        return context;
    }

    [Fact]
    public async Task CreateSupplier_StoresHashedPasswordAndMinimalFields()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new CreateUserRequest
        {
            FirstName = "Test",
            LastName = "Supplier",
            Email = "supplier@example.com",
            Password = "Secret123!",
            Role = UserRole.Supplier,
            ConsentVersion = "2025-01",
            ConsentAt = DateTimeOffset.UtcNow
        };

        var result = await controller.Create(request, CancellationToken.None);

        var created = Assert.IsType<CreatedAtActionResult>(result);
        var savedUser = context.Users.Single(u => u.Email == "supplier@example.com");
        Assert.Equal(UserRole.Supplier, savedUser.Role);
        Assert.NotEqual("Secret123!", savedUser.Password);
        Assert.Null(savedUser.AddressLine1);
        var consent = context.UserConsents.Single(c => c.UserId == savedUser.Id);
        Assert.Equal("2025-01", consent.ConsentVersion);
    }

    [Fact]
    public async Task CreateReceiverWithoutAddress_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new CreateUserRequest
        {
            FirstName = "Test",
            LastName = "Receiver",
            Email = "receiver@example.com",
            Password = "Secret123!",
            Role = UserRole.Receiver,
            ConsentVersion = "2025-01",
            ConsentAt = DateTimeOffset.UtcNow
        };

        var result = await controller.Create(request, CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Users);
    }

    [Fact]
    public async Task CreateReceiver_WithAddress_SavesAllFields()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new CreateUserRequest
        {
            FirstName = "Jane",
            LastName = "Receiver",
            Email = "receiver@test.com",
            Password = "Receiver123!",
            Role = UserRole.Receiver,
            AddressLine1 = "Main street 1",
            City = "Madrid",
            Province = "Madrid",
            PostalCode = "12345",
            ConsentVersion = "2025-01",
            ConsentAt = DateTimeOffset.UtcNow
        };

        var result = await controller.Create(request, CancellationToken.None);

        Assert.IsType<CreatedAtActionResult>(result);
        var saved = context.Users.Single(u => u.Email == "receiver@test.com");
        Assert.Equal("Main street 1", saved.AddressLine1);
        Assert.Equal("Madrid", saved.City);
        Assert.Equal("Madrid", saved.Province);
        Assert.Equal("12345", saved.PostalCode);
        Assert.NotEqual(request.Password, saved.Password);
    }

    [Fact]
    public async Task CreateUser_DuplicateEmail_ReturnsConflict()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new CreateUserRequest
        {
            FirstName = "Original",
            LastName = "User",
            Email = "duplicate@test.com",
            Password = "Secret123!",
            Role = UserRole.Supplier,
            ConsentVersion = "2025-01",
            ConsentAt = DateTimeOffset.UtcNow
        };

        await controller.Create(request, CancellationToken.None);
        var duplicateResult = await controller.Create(request, CancellationToken.None);

        Assert.IsType<ConflictObjectResult>(duplicateResult);
        Assert.Single(context.Users);
    }

    [Fact]
    public async Task CreateUser_BlankPassword_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new CreateUserRequest
        {
            FirstName = "No",
            LastName = "Password",
            Email = "nopass@test.com",
            Password = "   ",
            Role = UserRole.Supplier,
            ConsentVersion = "2025-01",
            ConsentAt = DateTimeOffset.UtcNow
        };

        var result = await controller.Create(request, CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.Users);
    }
}
