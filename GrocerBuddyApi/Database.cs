using GrocerBuddyApi.Models;
using Microsoft.EntityFrameworkCore;

namespace GrocerBuddyApi
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<RequesterInputs> RequesterInputs { get; set; }
        public DbSet<SupplierInputs> SupplierInputs { get; set; }
        public DbSet<TownModel> TownModel { get; set; }
        public DbSet<BuddyTrip> BuddyTrips { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<UserConsent> UserConsents { get; set; }
        public DbSet<UserProfile> UserProfiles { get; set; }
        public DbSet<OrderModel> Orders { get; set; }
        public DbSet<ProductModel> Products { get; set; }
        public DbSet<TripModel> Trips { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<TownModel>().HasData(
                new TownModel { Id = 1, TownName = "Madrid" },
                new TownModel { Id = 2, TownName = "Barcelona" },
                new TownModel { Id = 3, TownName = "Den Haag" },
                new TownModel { Id = 4, TownName = "Rotterdam" },
                new TownModel { Id = 5, TownName = "San Sebastian" },
                new TownModel { Id = 6, TownName = "Valencia" },
                new TownModel { Id = 7, TownName = "Rome" },
                new TownModel { Id = 8, TownName = "Praag" },
                new TownModel { Id = 9, TownName = "Budapest" },
                new TownModel { Id = 10, TownName = "Bratislava" }
            );

            modelBuilder.Entity<BuddyTrip>(entity =>
            {
                entity.Property(e => e.Date)
                      .IsRequired();

                entity.Property(e => e.Progress)
                      .HasConversion<string>()
                      .HasMaxLength(32);

                entity.HasIndex(e => e.RequesterInputsId).IsUnique();
                entity.HasIndex(e => e.SupplierInputsId)
                      .IsUnique()
                      .HasFilter("\"SupplierInputsId\" IS NOT NULL");

                entity.HasOne(e => e.Requester)
                      .WithOne(r => r.BuddyTrip)
                      .HasForeignKey<BuddyTrip>(e => e.RequesterInputsId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Supplier)
                      .WithOne(s => s.BuddyTrip)
                      .HasForeignKey<BuddyTrip>(e => e.SupplierInputsId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Town)
                      .WithMany()
                      .HasForeignKey(e => e.TownModelId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<User>(entity =>
            {
                entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
                entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(320);
                entity.Property(e => e.Password).IsRequired().HasMaxLength(128);
                entity.Property(e => e.AddressLine1).HasMaxLength(200);
                entity.Property(e => e.AddressLine2).HasMaxLength(200);
                entity.Property(e => e.City).HasMaxLength(100);
                entity.Property(e => e.Province).HasMaxLength(100);
                entity.Property(e => e.PostalCode).HasMaxLength(20);
                entity.Property(e => e.Role).HasConversion<string>().HasMaxLength(32);
                entity.HasIndex(e => e.Email).IsUnique();
            });

            modelBuilder.Entity<UserConsent>(entity =>
            {
                entity.Property(e => e.ConsentVersion).IsRequired().HasMaxLength(50);
                entity.Property(e => e.ConsentAt).IsRequired();

                entity.HasOne(e => e.User)
                      .WithMany(u => u.Consents)
                      .HasForeignKey(e => e.UserId)
                      .IsRequired()
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(e => new { e.UserId, e.ConsentVersion }).IsUnique();
            });

            modelBuilder.Entity<UserProfile>(entity =>
            {
                entity.HasKey(e => e.UserId);

                entity.Property(e => e.DisplayName)
                      .IsRequired()
                      .HasMaxLength(120);

                entity.HasOne(e => e.User)
                      .WithOne(u => u.Profile!)
                      .HasForeignKey<UserProfile>(e => e.UserId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Town)
                      .WithMany()
                      .HasForeignKey(e => e.TownModelId)
                      .OnDelete(DeleteBehavior.Restrict);
            });
            modelBuilder.Entity<TripModel>(entity =>
            {
                entity.HasKey(t => t.TripId);
                entity.OwnsOne(t => t.Capacity);
                entity.HasOne(t => t.Supplier)
                      .WithMany()
                      .HasForeignKey(t => t.SupplierId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(t => t.Town)
                      .WithMany()
                      .HasForeignKey(t => t.TownModelId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<OrderModel>(entity =>
            {
                entity.HasKey(o => o.OrderId);
                entity.HasOne(o => o.Trip)
                      .WithMany(t => t.Orders)
                      .HasForeignKey(o => o.TripId)
                      .OnDelete(DeleteBehavior.SetNull);
                entity.HasOne(o => o.Requester)
                      .WithMany()
                      .HasForeignKey(o => o.RequesterId)
                      .IsRequired()
                      .OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(o => o.Town)
                      .WithMany()
                      .HasForeignKey(o => o.TownModelId)
                      .OnDelete(DeleteBehavior.Restrict);
                entity.Property(o => o.Status)
                      .HasConversion<string>()
                      .HasMaxLength(32)
                      .HasDefaultValue(OrderStatus.Pending);
            });

            modelBuilder.Entity<ProductModel>(entity =>
            {
                entity.HasKey(p => p.Id);
                entity.Property(p => p.Name).IsRequired();
                entity.Property(p => p.Description).HasMaxLength(512);
                entity.Property(p => p.Category)
                      .HasConversion<string>()
                      .HasMaxLength(32);
                entity.HasOne(p => p.Order)
                      .WithMany(o => o.Products)
                      .HasForeignKey(p => p.OrderId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}
