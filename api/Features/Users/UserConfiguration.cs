using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Users;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    private readonly AppDbContext _db;
    public UserConfiguration(AppDbContext db) => _db = db;

    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(u => u.Id);

        builder.HasAlternateKey(u => new { u.FirmId, u.Id });

        builder.Property(u => u.Name).IsRequired().HasMaxLength(200);
        builder.Property(u => u.Email).IsRequired().HasMaxLength(320).HasColumnType("citext");
        builder.Property(u => u.Role).HasConversion<string>().HasMaxLength(20);
        builder.Property(u => u.DefaultHourlyRate).HasPrecision(12, 2);
        builder.Property(u => u.TwoFactorEnabled).HasDefaultValue(false);
        builder.Property(u => u.IsActive).HasDefaultValue(true);
        builder.Property(u => u.CreatedUtc).IsRequired();

        builder.HasIndex(u => new { u.FirmId, u.Email }).IsUnique();
        builder.HasIndex(u => new { u.EntraTid, u.EntraOid }).IsUnique();

        builder.HasOne<Firm>().WithMany().HasForeignKey(u => u.FirmId).OnDelete(DeleteBehavior.Restrict);
    }
}