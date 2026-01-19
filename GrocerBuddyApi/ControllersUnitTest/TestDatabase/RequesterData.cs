namespace GrocerBuddyApi.ControllersUnitTest.TestData;

public static class RequesterInputsData
{
    public static List<RequesterInputs> GetAll(List<TownModel> towns)
    {
        return new List<RequesterInputs>
        {
            new RequesterInputs
            {
                Name = "Alice",
                Email = "alice@test.com",
                Needs = "Groceries for the week",
                TownModelId = 1, // Madrid
                TownModel = towns[0]
            },
            new RequesterInputs
            {
                Name = "Bob",
                Email = "bob@test.com",
                Needs = "Fresh vegetables",
                TownModelId = 2, // Barcelona
                TownModel = towns[1]
            },
            new RequesterInputs
            {
                Name = "Charlie",
                Email = "charlie@test.com",
                Needs = "Baby supplies",
                TownModelId = 3, // Rotterdam
                TownModel = towns[3]
            }
        };
    }
}
