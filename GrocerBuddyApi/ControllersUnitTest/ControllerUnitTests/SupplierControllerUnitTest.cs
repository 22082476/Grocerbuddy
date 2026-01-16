using GrocerBuddyApi;
using GrocerBuddyApi.Controllers;
using GrocerBuddyApi.Models;
using ControllersUnitTest.Helpers;
using Xunit;
using System.Threading;
using System.Threading.Tasks;
using System.Linq;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class SupplierControllerTests
{
    private readonly ApplicationDbContext _context;
    private readonly FakeBuddyTripNotificationService _fakeNotifier;

    public SupplierControllerTests()
    {
        // Maak een testdatabase aan
        _context = TestDatabase.Create();
        _fakeNotifier = new FakeBuddyTripNotificationService();

       var towns = TownModelData.GetAll();
        _context.TownModel.RemoveRange(_context.TownModel);
        _context.TownModel.AddRange(towns);
        _context.SaveChanges();


        // Seed requesters
        var requesters = RequesterInputsData.GetAll(towns);
        _context.RequesterInputs.AddRange(requesters);
        _context.SaveChanges();
    }

    [Fact]
public async Task CreateSupplier_ShouldAutomaticallyCreateBuddyTrip_DebugContext()
{
    // Arrange
    var towns = _context.TownModel.ToList();
    var supplier = new SupplierInputs
    {
        Name = "Debug Supplier",
        Email = "debug@test.com",
        Supermarket = "DebugMart",
        RequestedDateTime = DateTime.UtcNow,
        TownModelId = towns[0].Id 
    };

    var controller = new SupplierController(_context, _fakeNotifier);

    // Act
    var result = await controller.Create(supplier, CancellationToken.None);

    // Assert: BuddyTrip automatisch aangemaakt
    var buddyTrip = _context.BuddyTrips.FirstOrDefault(bt => bt.SupplierInputsId == supplier.Id);
    Assert.NotNull(buddyTrip);
}

    [Fact]
    public async Task CreateSupplier_NoMatchingRequester_ShouldNotCreateBuddyTrip()
    {
        // Arrange: town zonder requester
        var towns = _context.TownModel.ToList();
        var supplier = new SupplierInputs
        {
            Name = "Lonely Supplier",
            Email = "lonely@test.com",
            Supermarket = "SoloMart",
            RequestedDateTime = DateTime.UtcNow,
            TownModelId = towns.Last().Id // town zonder requester
        };

        var controller = new SupplierController(_context, _fakeNotifier);

        // Act
        var result = await controller.Create(supplier, CancellationToken.None);

        // Assert: Supplier toegevoegd
        var dbSupplier = _context.SupplierInputs.FirstOrDefault(s => s.Email == "lonely@test.com");
        Assert.NotNull(dbSupplier);

        // Assert: Geen BuddyTrip aangemaakt
        var buddyTrip = _context.BuddyTrips.FirstOrDefault(bt => bt.SupplierInputsId == dbSupplier.Id);
        Assert.Null(buddyTrip);
    }
}
