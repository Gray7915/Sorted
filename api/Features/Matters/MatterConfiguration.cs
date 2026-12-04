using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Matters;

public class MatterConfiguration : IEntityTypeConfiguration<Matter>
{
	private readonly AppDbContext _db;
	public MatterConfiguration(AppDbContext db) => _db = db;

	public void Configure(EntityTypeBuilder<Matter> builder)
	{
		builder.HasKey(m => m.Id);

		// Target for composite FKs: (FirmId, Id)
		builder.HasAlternateKey(m => new { m.FirmId, m.Id });

		builder.Property(m => m.MatterReference).IsRequired().HasMaxLength(50);
		builder.Property(m => m.Name).IsRequired().HasMaxLength(200);
		builder.Property(m => m.IsArchived).HasDefaultValue(false);
		builder.Property(m => m.CreatedAt).IsRequired();

		builder.HasIndex(m => new { m.FirmId, m.MatterReference }).IsUnique();

		builder.HasOne<Firm>().WithMany().HasForeignKey(m => m.FirmId).OnDelete(DeleteBehavior.Restrict);
	}
}