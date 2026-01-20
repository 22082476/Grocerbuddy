using GrocerBuddyApi;
using GrocerBuddyApi.Controllers;
using GrocerBuddyApi.Models;
using ControllersUnitTest.Helpers;
using Xunit;
using System.Threading;
using System.Threading.Tasks;
using System.Linq;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class RequesterControllerTests
{
    private readonly ApplicationDbContext _context;
    private readonly FakeBuddyTripNotificationService _fakeNotifier;

    public RequesterControllerTests()
    {
        // Maak een testdatabase aan
        _context = TestDatabase.Create();
        _fakeNotifier = new FakeBuddyTripNotificationService();

        var towns = TownModelData.GetAll();
        _context.TownModel.RemoveRange(_context.TownModel);
        _context.TownModel.AddRange(towns);
        _context.SaveChanges();

        // Seed suppliers
        var suppliers = SupplierInputsData.GetAll(towns);
        _context.SupplierInputs.AddRange(suppliers);
        _context.SaveChanges();

        // Seed requesters
        var requesters = RequesterInputsData.GetAll(towns);
        _context.RequesterInputs.AddRange(requesters);
        _context.SaveChanges();
    }

    [Fact]
    public async Task CreateRequester_ShouldAutomaticallyCreateBuddyTrip()
    {
        // Arrange
        var towns = _context.TownModel.ToList();
        var town = towns[0];  

        var requester = new RequesterInputs
        {
            Name = "John Doe",
            Email = "john@test.com",
            Needs = "Groceries for the week",
            TownModelId = town.Id,
            TownModel = town,  
        };

        var controller = new RequestController(_context, _fakeNotifier);

        // Act
        var result = await controller.Create(requester, CancellationToken.None);

        // Assert: BuddyTrip automatisch aangemaakt
        var buddyTrip = _context.BuddyTrips.FirstOrDefault(bt => bt.RequesterInputsId == requester.Id);
        Assert.NotNull(buddyTrip);
        Assert.Equal(BuddyTripProgress.Matched, buddyTrip?.Progress);
    }

    [Fact]
    public async Task CreateRequester_NoMatchingSupplier_ShouldCreateUnmatchedBuddyTrip()
    {
        // Arrange: Create a requester in a town without a supplier
        var towns = _context.TownModel.ToList();
        var townWithoutSuppliers = towns.Last(); 

        var requester = new RequesterInputs
        {
            Name = "Lonely Requester",
            Email = "lonely@test.com",
            Needs = "Groceries for the week",
            TownModelId = townWithoutSuppliers.Id,
            TownModel = townWithoutSuppliers,  
        };

        var controller = new RequestController(_context, _fakeNotifier);

        // Act
        var result = await controller.Create(requester, CancellationToken.None);

        // Assert: Requester toegevoegd
        var dbRequester = _context.RequesterInputs.FirstOrDefault(r => r.Email == "lonely@test.com");
        Assert.NotNull(dbRequester);

        // Assert: Geen matching supplier, BuddyTrip met Unmatched status
        var buddyTrip = _context.BuddyTrips.FirstOrDefault(bt => bt.RequesterInputsId == dbRequester.Id);
        Assert.NotNull(buddyTrip);
        Assert.Equal(BuddyTripProgress.Unmatched, buddyTrip?.Progress);
    }

    [Fact]
    public async Task GetAllRequesters_ReturnsAllRequesters()
    {
        // Arrange
        var controller = new RequestController(_context, _fakeNotifier);

        // Act
        var result = await controller.GetAllRequesters();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var requesters = Assert.IsAssignableFrom<IEnumerable<RequesterInputs>>(okResult.Value);
        Assert.NotEmpty(requesters);
    }

    [Fact]
    public async Task Create_WithInvalidModelState_ReturnsBadRequest()
    {
        // Arrange
        var towns = _context.TownModel.ToList();
        var controller = new RequestController(_context, _fakeNotifier);
        controller.ModelState.AddModelError("Name", "Name is required");
        var requester = new RequesterInputs 
        { 
            Name = "Test", 
            Email = "test@test.com", 
            Needs = "Some needs",
            TownModelId = towns[0].Id,
            TownModel = towns[0]
        };

        // Act
        var result = await controller.Create(requester, CancellationToken.None);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);
    }
}