using Microsoft.EntityFrameworkCore;

public class ApplicationDbContext : DbContext
{
    public DbSet<RequesterInputs> RequesterInputs { get; set; }
    public DbSet<SupplierInputs> SupplierInputs { get; set; }
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        optionsBuilder.UseSqlServer(
            @"Server=Bart-PC\SQLEXPRESS;Database=Test;ConnectRetryCount=0;Trusted_Connection=True;TrustServerCertificate=True");
    }
}