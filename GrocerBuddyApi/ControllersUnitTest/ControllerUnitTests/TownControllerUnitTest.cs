using Xunit;
using Microsoft.AspNetCore.Mvc;
using GrocerBuddyApi;
using ControllersUnitTest.Helpers;

namespace ControllersUnitTest
{
public class TownModelControllerTests {
    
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
    var towns = result.Value as List<TownModel>;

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
        var result = await controller.Create(newTown) as CreatedAtActionResult;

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
    }
}
