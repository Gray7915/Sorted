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

    internal Guid CurrentFirmId => _tenant.FirmId;

    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Firm> Firms => Set<Firm>();
    public DbSet<User> Users => Set<User>();
    public DbSet<UserInvitation> UserInvitations => Set<UserInvitation>();


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new ClientConfiguration(this));
        modelBuilder.ApplyConfiguration(new FirmConfiguration(this));
        modelBuilder.ApplyConfiguration(new UserConfiguration(this));
        modelBuilder.ApplyConfiguration(new UserInvitationConfiguration(this));

        modelBuilder.Entity<User>().HasQueryFilter(u => u.FirmId == CurrentFirmId);
        modelBuilder.Entity<UserInvitation>().HasQueryFilter(i => i.FirmId == CurrentFirmId);
        modelBuilder.Entity<Client>().HasQueryFilter(c => c.FirmId == CurrentFirmId);
        modelBuilder.Entity<Firm>().HasQueryFilter(f => f.Id == CurrentFirmId);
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