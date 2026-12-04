using Api.Features.Clients;
using Api.Features.Firms;
using Api.Features.Matters;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Matters;

public class ClientToMatter : ITenantEntity
{
	public Guid FirmId { get; set; }
	public Guid MatterId { get; set; }
	public Guid ClientId { get; set; }
	public bool IsPrimary { get; set; }
	public DateTime CreatedAt { get; set; }
}

public class ClientToMatterConfiguration : IEntityTypeConfiguration<ClientToMatter>
{
	public void Configure(EntityTypeBuilder<ClientToMatter> builder)
	{
		builder.HasKey(x => new { x.MatterId, x.ClientId });
		builder.HasIndex(x => new { x.FirmId, x.ClientId });
		builder.Property(x => x.IsPrimary).HasDefaultValue(false);

		// At most one primary client per matter
		builder.HasIndex(x => x.MatterId).IsUnique().HasFilter("\"IsPrimary\"");

		builder.HasOne<Matter>().WithMany()
			.HasForeignKey(x => new { x.FirmId, x.MatterId })
			.HasPrincipalKey(m => new { m.FirmId, m.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<Client>().WithMany()
			.HasForeignKey(x => new { x.FirmId, x.ClientId })
			.HasPrincipalKey(c => new { c.FirmId, c.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<Firm>().WithMany().HasForeignKey(x => x.FirmId).OnDelete(DeleteBehavior.Restrict);
	}
}