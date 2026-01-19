namespace GrocerBuddyApi.ControllersUnitTest.TestData;

public static class TownModelData
{
    public static List<TownModel> GetAll()
    {
        return new List<TownModel>
        {
            new TownModel { TownName = "Madrid" },
            new TownModel { TownName = "Barcelona" },
            new TownModel { TownName = "Den Haag" },
            new TownModel { TownName = "Rotterdam" },
            new TownModel { TownName = "San Sebastian" },
            new TownModel { TownName = "Valencia" },
            new TownModel { TownName = "Rome" },
            new TownModel { TownName = "Praag" },
            new TownModel { TownName = "Budapest" },
            new TownModel { TownName = "Bratislava" }
        };
    }
}

