using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Controllers;
using GrocerBuddyApi.Contracts;
using ControllersUnitTest.Helpers;
using Xunit;
using Microsoft.AspNetCore.Mvc;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class UserProfileControllerUnitTest
{
    private static ApplicationDbContext CreateContext()
    {
        var context = TestDatabase.Create();
        context.Users.RemoveRange(context.Users);
        context.UserProfiles.RemoveRange(context.UserProfiles);
        context.SaveChanges();
        return context;
    }

    private static User SeedUser(ApplicationDbContext context)
    {
        var user = new User
        {
            FirstName = "Jane",
            LastName = "Doe",
            Email = "profile@test.com",
            Password = "hashed",
            Role = UserRole.Supplier
        };

        context.Users.Add(user);
        context.SaveChanges();
        return user;
    }

    [Fact]
    public async Task Upsert_CreatesProfile_WhenMissing()
    {
        using var context = CreateContext();
        var user = SeedUser(context);
        var townId = context.TownModel.First().Id;
        var controller = new UserProfileController(context);

        var request = new UpdateUserProfileRequest
        {
            DisplayName = "Jane D",
            TownModelId = townId
        };

        var result = await controller.Upsert(user.Id, request, CancellationToken.None);

        Assert.IsType<OkObjectResult>(result);
        var stored = context.UserProfiles.Single(p => p.UserId == user.Id);
        Assert.Equal(request.TownModelId, stored.TownModelId);
        Assert.Equal(request.DisplayName, stored.DisplayName);
    }

    [Fact]
    public async Task Get_ReturnsProfile_WhenExists()
    {
        using var context = CreateContext();
        var user = SeedUser(context);
        var town = context.TownModel.First();
        context.UserProfiles.Add(new UserProfile
        {
            UserId = user.Id,
            TownModelId = town.Id,
            DisplayName = "Test Display",
            Town = town,
            User = user
        });
        context.SaveChanges();

        var controller = new UserProfileController(context);
        var result = await controller.Get(user.Id, CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result);
        var payload = Assert.IsType<UserProfileResponse>(ok.Value);
        Assert.Equal(user.Id, payload.UserId);
        Assert.Equal(town.Id, payload.TownModelId);
        Assert.Equal(town.TownName, payload.TownName);
    }

    [Fact]
    public async Task Upsert_ForMissingUser_ReturnsNotFound()
    {
        using var context = CreateContext();
        var controller = new UserProfileController(context);
        var townId = context.TownModel.First().Id;

        var result = await controller.Upsert(999, new UpdateUserProfileRequest
        {
            DisplayName = "Nobody",
            TownModelId = townId
        }, CancellationToken.None);

        Assert.IsType<NotFoundObjectResult>(result);
    }

    [Fact]
    public async Task Get_WithUserButNoProfile_ReturnsNotFound()
    {
        using var context = CreateContext();
        var user = SeedUser(context);

        var controller = new UserProfileController(context);
        var result = await controller.Get(user.Id, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result);
    }

    [Fact]
    public async Task Upsert_WithInvalidTown_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var user = SeedUser(context);
        var controller = new UserProfileController(context);

        var request = new UpdateUserProfileRequest
        {
            DisplayName = "Test",
            TownModelId = 999 // Non-existent
        };

        var result = await controller.Upsert(user.Id, request, CancellationToken.None);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Contains("Town", badRequest.Value!.ToString()!);
    }

    [Fact]
    public async Task Upsert_UpdatesExistingProfile_WhenExists()
    {
        using var context = CreateContext();
        var user = SeedUser(context);
        var town = context.TownModel.First();
        var profile = new UserProfile
        {
            UserId = user.Id,
            TownModelId = town.Id,
            DisplayName = "Old Name"
        };
        context.UserProfiles.Add(profile);
        context.SaveChanges();

        var controller = new UserProfileController(context);
        var request = new UpdateUserProfileRequest
        {
            DisplayName = "New Name",
            TownModelId = town.Id
        };

        var result = await controller.Upsert(user.Id, request, CancellationToken.None);

        Assert.IsType<OkObjectResult>(result);
        var updated = context.UserProfiles.Single(p => p.UserId == user.Id);
        Assert.Equal("New Name", updated.DisplayName);
    }
}
