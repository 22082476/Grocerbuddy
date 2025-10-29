using Microsoft.EntityFrameworkCore;

public class ApplicationDbContext : DbContext
{
    public DbSet<RequesterInputs> RequesterInputs { get; set; }
    public DbSet<SupplierInputs> SupplierInputs { get; set; }
    public DbSet<TownModel> TownModel { get; set; }
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.UseSqlServer(
            @"Server=Laptop;Database=Test;ConnectRetryCount=0;Trusted_Connection=True;TrustServerCertificate=True");
    }
}