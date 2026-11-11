using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Users;

public class UserInvitation : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid FirmId { get; set; }
    public string Email { get; set; } = "";
    public UserRole Role { get; set; } = UserRole.Staff;

    // SHA-256 hash of the token. The raw token is shown once and never stored.
    public string TokenHash { get; set; } = "";

    public DateTime ExpiresUtc { get; set; }
    public DateTime? AcceptedUtc { get; set; }
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}

public class UserInvitationConfiguration : IEntityTypeConfiguration<UserInvitation>
{
    public void Configure(EntityTypeBuilder<UserInvitation> b)
    {
        b.Property(i => i.Email).IsRequired().HasMaxLength(320);
        b.Property(i => i.Role).HasConversion<string>().HasMaxLength(20);
        b.Property(i => i.TokenHash).IsRequired().HasMaxLength(64);

        b.HasIndex(i => i.TokenHash).IsUnique();
        b.HasIndex(i => new { i.FirmId, i.Email });

        b.HasOne<Firm>().WithMany().HasForeignKey(i => i.FirmId).OnDelete(DeleteBehavior.Restrict);
    }
}