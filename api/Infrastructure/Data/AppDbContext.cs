using Api.Features.Clients;
using Microsoft.EntityFrameworkCore;

namespace Api.Infrastructure.Data;

public class AppDbContext : DbContext
{
    private readonly ITenantProvider _tenant;

    public AppDbContext(DbContextOptions<AppDbContext> options, ITenantProvider tenant)
        : base(options)
    {
        _tenant = tenant;
    }

    private Guid CurrentFirmId => _tenant.FirmId;

    public DbSet<Client> Clients => Set<Client>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Every query on Clients is automatically limited to the current firm.
        modelBuilder.Entity<Client>().HasQueryFilter(c => c.FirmId == CurrentFirmId);
        modelBuilder.Entity<Client>().HasIndex(c => new { c.FirmId, c.Name });
    }

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        // New rows are stamped with the current firm automatically.
        foreach (var entry in ChangeTracker.Entries<ITenantEntity>()
                     .Where(e => e.State == EntityState.Added))
        {
            entry.Entity.FirmId = CurrentFirmId;
        }
        return base.SaveChangesAsync(ct);
    }
}