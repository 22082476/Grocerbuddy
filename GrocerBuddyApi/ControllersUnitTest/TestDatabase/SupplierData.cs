namespace GrocerBuddyApi.ControllersUnitTest.TestData;

public static class SupplierInputsData
{
    public static List<SupplierInputs> GetAll(List<TownModel> towns)
    {
        return new List<SupplierInputs>
        {
            new SupplierInputs
            {
                Id = 1,
                Name = "Supermarket Madrid Center",
                Email = "supplier1@test.com",
                Supermarket = "Mercadona",
                RequestedDateTime = DateTime.UtcNow.AddDays(-1),
                TownModelId = towns[0].Id,
                TownModel = towns[0]
            },
            new SupplierInputs
            {
                Id = 2,
                Name = "Barcelona Fresh Market",
                Email = "supplier2@test.com",
                Supermarket = "Carrefour",
                RequestedDateTime = DateTime.UtcNow,
                TownModelId = towns[1].Id,
                TownModel = towns[1]
            },
            new SupplierInputs
            {
                Id = 3,
                Name = "Rotterdam Grocer",
                Email = "supplier3@test.com",
                Supermarket = "Albert Heijn",
                RequestedDateTime = DateTime.UtcNow.AddHours(-3),
                TownModelId = towns[3].Id,
                TownModel = towns[3]
            }
        };
    }
}
