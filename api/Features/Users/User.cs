using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Users;

public class User : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EntraTid { get; set; }
    public Guid EntraOid { get; set; }
    public Guid FirmId { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";          // always stored lowercase
    public UserRole Role { get; set; } = UserRole.Staff;
    public decimal? DefaultHourlyRate { get; set; }
    public bool TwoFactorEnabled { get; set; }
    public bool IsActive { get; set; } = true;       // deactivate instead of deleting
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> b)
    {
        b.Property(u => u.Name).IsRequired().HasMaxLength(200);
        b.Property(u => u.Email).IsRequired().HasMaxLength(320);
        b.Property(u => u.Role).HasConversion<string>().HasMaxLength(20);
        b.Property(u => u.DefaultHourlyRate).HasPrecision(10, 2);

        b.HasIndex(u => u.Email).IsUnique();         // one account per email, across all firms
        b.HasIndex(u => u.FirmId);

        b.HasOne<Firm>().WithMany().HasForeignKey(u => u.FirmId).OnDelete(DeleteBehavior.Restrict);
    }
}