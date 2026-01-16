using GrocerBuddyApi.Services;
using GrocerBuddyApi;
using GrocerBuddyApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System.Threading;
using System.Threading.Tasks;
using System;
using System.Linq;
using Xunit;

namespace GrocerBuddyApi.ControllersUnitTest.ControllerUnitTests;

public class TripAutoCloseServiceUnitTest
{
    private static ApplicationDbContext CreateSharedContext(string dbName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(dbName)
            .Options;

        var context = new ApplicationDbContext(options);
        context.Database.EnsureCreated();
        return context;
    }

    [Fact]
    public async Task CloseExpiredTrips_ClosesTripsWithPastOffsetDate()
    {
        var dbName = Guid.NewGuid().ToString();
        int expiredTripId;
        int futureTripId;
        
        // Arrange - Setup data
        using (var context = CreateSharedContext(dbName))
        {
            var supplier = new User
            {
                FirstName = "Test",
                LastName = "Supplier",
                Email = "autoclose-supplier@test.com",
                Password = "hashed",
                Role = UserRole.Supplier
            };
            context.Users.Add(supplier);
            context.SaveChanges();

            var town = context.TownModel.First();

            var expiredTrip = new TripModel
            {
                TripStartDate = DateTime.UtcNow.AddDays(1),
                TripOffsetDate = DateTime.UtcNow.AddHours(-1),
                Status = TripStatus.Open,
                SupplierId = supplier.Id,
                TownModelId = town.Id,
                Supermarket = "Test Market",
                Capacity = new TripCapacity { SmallCapacity = 5, MediumCapacity = 3, LargeCapacity = 2 }
            };

            var futureTrip = new TripModel
            {
                TripStartDate = DateTime.UtcNow.AddDays(2),
                TripOffsetDate = DateTime.UtcNow.AddHours(2),
                Status = TripStatus.Open,
                SupplierId = supplier.Id,
                TownModelId = town.Id,
                Supermarket = "Future Market",
                Capacity = new TripCapacity { SmallCapacity = 5, MediumCapacity = 3, LargeCapacity = 2 }
            };

            context.Trips.AddRange(expiredTrip, futureTrip);
            context.SaveChanges();
            
            expiredTripId = expiredTrip.TripId;
            futureTripId = futureTrip.TripId;
        }

        // Act - Run auto-close
        using (var context = CreateSharedContext(dbName))
        {
            var serviceProvider = new ServiceCollection()
                .AddScoped(_ => context)
                .AddLogging()
                .BuildServiceProvider();

            var logger = serviceProvider.GetRequiredService<ILogger<TripAutoCloseService>>();
            var service = new TripAutoCloseService(serviceProvider, logger);

            var method = typeof(TripAutoCloseService).GetMethod(
                "CloseExpiredTripsAsync",
                System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
            
            await (Task)method!.Invoke(service, new object[] { CancellationToken.None })!;
        }

        // Assert
        using (var context = CreateSharedContext(dbName))
        {
            var closedTrip = context.Trips.Find(expiredTripId);
            var openTrip = context.Trips.Find(futureTripId);

            Assert.NotNull(closedTrip);
            Assert.NotNull(openTrip);
            Assert.Equal(TripStatus.Closed, closedTrip.Status);
            Assert.Equal(TripStatus.Open, openTrip.Status);
        }
    }

    [Fact]
    public async Task CloseExpiredTrips_DoesNotCloseAlreadyClosedTrips()
    {
        var dbName = Guid.NewGuid().ToString();
        int tripId;
        
        using (var context = CreateSharedContext(dbName))
        {
            var supplier = new User
            {
                FirstName = "Test",
                LastName = "Supplier",
                Email = "already-closed@test.com",
                Password = "hashed",
                Role = UserRole.Supplier
            };
            context.Users.Add(supplier);
            context.SaveChanges();

            var town = context.TownModel.First();

            var alreadyClosedTrip = new TripModel
            {
                TripStartDate = DateTime.UtcNow.AddDays(1),
                TripOffsetDate = DateTime.UtcNow.AddHours(-1),
                Status = TripStatus.Closed,
                SupplierId = supplier.Id,
                TownModelId = town.Id,
                Supermarket = "Test Market",
                Capacity = new TripCapacity { SmallCapacity = 5, MediumCapacity = 3, LargeCapacity = 2 }
            };

            context.Trips.Add(alreadyClosedTrip);
            context.SaveChanges();
            tripId = alreadyClosedTrip.TripId;
        }

        using (var context = CreateSharedContext(dbName))
        {
            var serviceProvider = new ServiceCollection()
                .AddScoped(_ => context)
                .AddLogging()
                .BuildServiceProvider();

            var logger = serviceProvider.GetRequiredService<ILogger<TripAutoCloseService>>();
            var service = new TripAutoCloseService(serviceProvider, logger);

            var method = typeof(TripAutoCloseService).GetMethod(
                "CloseExpiredTripsAsync",
                System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
            
            await (Task)method!.Invoke(service, new object[] { CancellationToken.None })!;
        }

        using (var context = CreateSharedContext(dbName))
        {
            var trip = context.Trips.Find(tripId);
            Assert.NotNull(trip);
            Assert.Equal(TripStatus.Closed, trip.Status);
        }
    }

    [Fact]
    public async Task CloseExpiredTrips_HandlesMultipleExpiredTrips()
    {
        var dbName = Guid.NewGuid().ToString();
        
        using (var context = CreateSharedContext(dbName))
        {
            var supplier = new User
            {
                FirstName = "Test",
                LastName = "Supplier",
                Email = "multiple-trips@test.com",
                Password = "hashed",
                Role = UserRole.Supplier
            };
            context.Users.Add(supplier);
            context.SaveChanges();

            var town = context.TownModel.First();

            for (int i = 0; i < 3; i++)
            {
                var trip = new TripModel
                {
                    TripStartDate = DateTime.UtcNow.AddDays(1),
                    TripOffsetDate = DateTime.UtcNow.AddHours(-i - 1),
                    Status = TripStatus.Open,
                    SupplierId = supplier.Id,
                    TownModelId = town.Id,
                    Supermarket = $"Market {i}",
                    Capacity = new TripCapacity { SmallCapacity = 5, MediumCapacity = 3, LargeCapacity = 2 }
                };
                context.Trips.Add(trip);
            }
            context.SaveChanges();
        }

        using (var context = CreateSharedContext(dbName))
        {
            var serviceProvider = new ServiceCollection()
                .AddScoped(_ => context)
                .AddLogging()
                .BuildServiceProvider();

            var logger = serviceProvider.GetRequiredService<ILogger<TripAutoCloseService>>();
            var service = new TripAutoCloseService(serviceProvider, logger);

            var method = typeof(TripAutoCloseService).GetMethod(
                "CloseExpiredTripsAsync",
                System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
            
            await (Task)method!.Invoke(service, new object[] { CancellationToken.None })!;
        }

        using (var context = CreateSharedContext(dbName))
        {
            var closedCount = context.Trips.Count(t => t.Status == TripStatus.Closed);
            Assert.Equal(3, closedCount);
        }
    }
}
