using GrocerBuddyApi;
using Microsoft.EntityFrameworkCore;

namespace ControllersUnitTest.Helpers
{
    public static class TestDatabase
    {
        public static ApplicationDbContext Create()
        {
            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString()) // Elke test krijgt een schone database
                .Options;

            var context = new ApplicationDbContext(options);
            context.Database.EnsureCreated();
            return context;
        }
    }
}

