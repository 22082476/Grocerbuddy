using ControllersUnitTest.Helpers;
using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Xunit;
using BCryptNet = BCrypt.Net.BCrypt;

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

    [Fact]
    public async Task Login_WithValidCredentials_ReturnsOkWithUser()
    {
        using var context = CreateContext();
        var password = "Secret123!";
        var user = new User
        {
            FirstName = "Valid",
            LastName = "User",
            Email = "valid@test.com",
            Password = BCryptNet.HashPassword(password),
            Role = UserRole.Supplier
        };
        context.Users.Add(user);
        context.SaveChanges();

        var controller = new UserController(context);
        var request = new LoginRequest { Email = "Valid@Test.com", Password = password }; // casing check

        var result = await controller.Login(request, CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<LoginResponse>(ok.Value);
        Assert.Equal(user.Id, response.Id);
        Assert.Equal(user.FirstName, response.FirstName);
        Assert.Equal(user.LastName, response.LastName);
        Assert.Equal(user.Email, response.Email);
        Assert.Equal(user.Role, response.Role);
    }

    [Fact]
    public async Task Login_WithInvalidPassword_ReturnsUnauthorized()
    {
        using var context = CreateContext();
        var user = new User
        {
            FirstName = "Invalid",
            LastName = "Password",
            Email = "invalid@test.com",
            Password = BCryptNet.HashPassword("CorrectPass123!"),
            Role = UserRole.Receiver
        };
        context.Users.Add(user);
        context.SaveChanges();

        var controller = new UserController(context);
        var request = new LoginRequest { Email = "invalid@test.com", Password = "WrongPass" };

        var result = await controller.Login(request, CancellationToken.None);

        Assert.IsType<UnauthorizedObjectResult>(result);
    }

    [Fact]
    public async Task Login_WithMissingEmail_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new LoginRequest { Email = "   ", Password = "AnyPass123" };

        var result = await controller.Login(request, CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Login_WithUnknownUser_ReturnsUnauthorized()
    {
        using var context = CreateContext();
        var controller = new UserController(context);
        var request = new LoginRequest { Email = "nouser@test.com", Password = "Whatever123" };

        var result = await controller.Login(request, CancellationToken.None);

        Assert.IsType<UnauthorizedObjectResult>(result);
    }
}
