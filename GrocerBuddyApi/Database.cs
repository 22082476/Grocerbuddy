using Microsoft.EntityFrameworkCore;

public class ApplicationDbContext : DbContext
{
    public DbSet<RequesterInputs> RequesterInputs { get; set; }
    public DbSet<SupplierInputs> SupplierInputs { get; set; }
    public DbSet<TownModel> TownModel { get; set; }
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.UseSqlServer(
            @"Server=Bart-PC\SQLEXPRESS;Database=Test;ConnectRetryCount=0;Trusted_Connection=True;TrustServerCertificate=True");
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // It's good practice to call the base method first
        base.OnModelCreating(modelBuilder);

        // --- This is the new part ---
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
    }
}