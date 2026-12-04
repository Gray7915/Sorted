using Api.Features.Firms;
using Api.Features.Users;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Matters;

public class UserToMatter : ITenantEntity
{
	public Guid FirmId { get; set; }
	public Guid MatterId { get; set; }
	public Guid UserId { get; set; }
	public DateTime AssignedAt { get; set; }
}

public class UserToMatterConfiguration : IEntityTypeConfiguration<UserToMatter>
{
	public void Configure(EntityTypeBuilder<UserToMatter> builder)
	{
		builder.HasKey(x => new { x.MatterId, x.UserId });
		builder.HasIndex(x => new { x.FirmId, x.UserId });

		builder.HasOne<Matter>().WithMany()
			.HasForeignKey(x => new { x.FirmId, x.MatterId })
			.HasPrincipalKey(m => new { m.FirmId, m.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<User>().WithMany()
			.HasForeignKey(x => new { x.FirmId, x.UserId })
			.HasPrincipalKey(u => new { u.FirmId, u.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<Firm>().WithMany().HasForeignKey(x => x.FirmId).OnDelete(DeleteBehavior.Restrict);
	}
}