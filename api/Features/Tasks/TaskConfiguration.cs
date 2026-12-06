using Api.Features.Firms;
using Api.Features.Matters;
using Api.Features.Users;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Tasks;

public class TaskItemConfiguration : IEntityTypeConfiguration<TaskItem>
{
	private readonly AppDbContext _db;
	public TaskItemConfiguration(AppDbContext db) => _db = db;
	public void Configure(EntityTypeBuilder<TaskItem> builder)
	{
		builder.ToTable("Tasks");
		builder.HasKey(t => t.Id);

		builder.Property(t => t.Title).IsRequired().HasMaxLength(200);
		builder.Property(t => t.Status).HasConversion<string>().HasMaxLength(20);
		builder.Property(t => t.IsArchived).HasDefaultValue(false);
		builder.Property(t => t.CreatedAt).IsRequired();

		builder.HasIndex(t => new { t.FirmId, t.MatterId });
		builder.HasIndex(t => new { t.FirmId, t.AssignedUserId, t.Status });

		builder.HasQueryFilter(t => t.FirmId == _db.CurrentFirmId);
		builder.HasOne<Matter>().WithMany()
			.HasForeignKey(t => new { t.FirmId, t.MatterId })
			.HasPrincipalKey(m => new { m.FirmId, m.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<User>().WithMany()
			.HasForeignKey(t => new { t.FirmId, t.AssignedUserId })
			.HasPrincipalKey(u => new { u.FirmId, u.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<User>().WithMany()
			.HasForeignKey(t => new { t.FirmId, t.CreatedByUserId })
			.HasPrincipalKey(u => new { u.FirmId, u.Id })
			.OnDelete(DeleteBehavior.Restrict);

		builder.HasOne<Firm>().WithMany()
			.HasForeignKey(t => t.FirmId)
			.OnDelete(DeleteBehavior.Restrict);
	}
}