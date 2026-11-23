using Api.Features.Clients;
using Api.Features.Firms;
using Api.Features.Users;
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
    public DbSet<Firm> Firms => Set<Firm>();
    public DbSet<User> Users => Set<User>();
    public DbSet<UserInvitation> UserInvitations => Set<UserInvitation>();

    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>().HasIndex(u => new {u.EntraTid, u.EntraOid}).IsUnique();
        
        // Every query on Clients is automatically limited to the current firm.
        modelBuilder.Entity<Client>().HasQueryFilter(c => c.FirmId == CurrentFirmId);
        modelBuilder.Entity<Client>().HasIndex(c => new { c.FirmId, c.Name });
        modelBuilder.Entity<Firm>().HasQueryFilter(f => f.Id == CurrentFirmId);
        modelBuilder.Entity<User>().HasQueryFilter(u => u.FirmId == CurrentFirmId);
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
        modelBuilder.Entity<UserInvitation>().HasQueryFilter(i => i.FirmId == CurrentFirmId);
        modelBuilder.Entity<UserInvitation>().HasIndex(i => i.TokenHash).IsUnique();

        modelBuilder.Entity<User>().HasOne<Firm>().WithMany().HasForeignKey(u => u.FirmId);
        modelBuilder.Entity<UserInvitation>().HasOne<Firm>().WithMany().HasForeignKey(i => i.FirmId);
    }

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        // New rows are stamped with the current firm automatically.
        foreach (var entry in ChangeTracker.Entries<ITenantEntity>()
             .Where(e => e.State == EntityState.Added && e.Entity.FirmId == Guid.Empty))
        {
            entry.Entity.FirmId = CurrentFirmId;
        }
        return base.SaveChangesAsync(ct);
    }
}