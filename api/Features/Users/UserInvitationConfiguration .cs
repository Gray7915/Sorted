using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Users;

public class UserInvitationConfiguration : IEntityTypeConfiguration<UserInvitation>
{
    private readonly AppDbContext _db;
    public UserInvitationConfiguration(AppDbContext db) => _db = db;

    public void Configure(EntityTypeBuilder<UserInvitation> builder)
    {
        builder.HasQueryFilter(i => i.FirmId == _db.CurrentFirmId);

        builder.Property(i => i.Email).IsRequired().HasMaxLength(320);
        builder.Property(i => i.Role).HasConversion<string>().HasMaxLength(20);
        builder.Property(i => i.TokenHash).IsRequired().HasMaxLength(64);

        builder.HasIndex(i => i.TokenHash).IsUnique();
        builder.HasIndex(i => new { i.FirmId, i.Email });

        builder.HasOne<Firm>().WithMany().HasForeignKey(i => i.FirmId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Firm>().WithMany().HasForeignKey(i => i.FirmId);

    }
}