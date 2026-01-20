using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using GrocerBuddyApi.Controllers;
using ControllersUnitTest.Helpers;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class TownModelControllerUnitTests {
    
    [Fact]
   public async Task GetAllTownModels_ShouldReturnSeededTowns()
    {
            // Arrange
    var context = TestDatabase.Create();
    context.TownModel.RemoveRange(context.TownModel);  

    context.TownModel.AddRange(TownModelData.GetAll());
    await context.SaveChangesAsync();

    var controller = new TownModelController(context);

    // Act
    var result = await controller.GetAllTownModels() as OkObjectResult;

    // Assert
    Assert.NotNull(result);
    var towns = Assert.IsType<List<TownModel>>(result!.Value);

    Assert.Equal(10, towns.Count);  
    Assert.Contains(towns, t => t.TownName == "Madrid");
    Assert.Contains(towns, t => t.TownName == "Rotterdam");
}


    [Fact]
    public async Task Create_ShouldAddNewTownModel(){
        
        // Arrange
        var context = TestDatabase.Create();
        var controller = new TownModelController(context);
        var newTown = new TownModel
            {
                Id = 11,
                TownName = "Teststad"
            };

        // Act
        var result = await controller.Create(newTown, CancellationToken.None) as CreatedAtActionResult;

        // Assert
        Assert.NotNull(result);
        Assert.Equal(nameof(TownModelController.GetAllTownModels), result.ActionName);

        var createdTown = result.Value as TownModel;
        Assert.NotNull(createdTown);
        Assert.Equal("Teststad", createdTown.TownName);

        var townInDb = await context.TownModel.FindAsync(newTown.Id);
        Assert.NotNull(townInDb);
        Assert.Equal("Teststad", townInDb.TownName);
    }

    [Fact]
    public async Task Create_WithInvalidModelState_ReturnsBadRequest()
    {
        // Arrange
        var context = TestDatabase.Create();
        var controller = new TownModelController(context);
        controller.ModelState.AddModelError("TownName", "TownName is required");
        var town = new TownModel { Id = 50 };

        // Act
        var result = await controller.Create(town, CancellationToken.None);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);
    }
}
