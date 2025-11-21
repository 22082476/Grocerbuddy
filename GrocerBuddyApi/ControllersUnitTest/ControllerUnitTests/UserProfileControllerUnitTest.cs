using ControllersUnitTest.Helpers;
using GrocerBuddyApi.Contracts;
using Microsoft.AspNetCore.Mvc;
using Xunit;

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
            ProfilePhotoUrl = "http://example.com/pic.jpg",
            TownModelId = townId,
            SearchRadiusKm = 12,
            PreferredCapacity = 4
        };

        var result = await controller.Upsert(user.Id, request, CancellationToken.None);

        Assert.IsType<OkObjectResult>(result);
        var stored = context.UserProfiles.Single(p => p.UserId == user.Id);
        Assert.Equal(request.SearchRadiusKm, stored.SearchRadiusKm);
        Assert.Equal(request.PreferredCapacity, stored.PreferredCapacity);
        Assert.Equal(request.TownModelId, stored.TownModelId);
        Assert.Equal(request.ProfilePhotoUrl, stored.ProfilePhotoUrl);
        Assert.Equal(request.DisplayName, stored.DisplayName);
    }

    [Fact]
    public async Task Upsert_InvalidRadius_ReturnsBadRequest()
    {
        using var context = CreateContext();
        var user = SeedUser(context);
        var controller = new UserProfileController(context);

        var request = new UpdateUserProfileRequest
        {
            ProfilePhotoUrl = null,
            TownModelId = context.TownModel.First().Id,
            SearchRadiusKm = 0,
            PreferredCapacity = 2
        };

        var result = await controller.Upsert(user.Id, request, CancellationToken.None);

        Assert.IsType<BadRequestObjectResult>(result);
        Assert.Empty(context.UserProfiles);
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
            SearchRadiusKm = 15,
            PreferredCapacity = 3,
            ProfilePhotoUrl = "http://example.com/avatar.png",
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
}
