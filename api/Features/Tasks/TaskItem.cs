using Api.Infrastructure.Data;

namespace Api.Features.Tasks;

public class TaskItem : ITenantEntity
{
	public Guid Id { get; set; } = Guid.NewGuid();
	public Guid FirmId { get; set; }
	public Guid MatterId { get; set; }
	public Guid? AssignedUserId { get; set; }
	public Guid CreatedByUserId { get; set; }
	public string Title { get; set; } = null!;
	public string? Description { get; set; }
	public TaskItemStatus Status { get; set; }
	public TaskPriority Priority { get; set; }
	public DateTime? DueDate { get; set; }
	public DateTime? CompletedAt { get; set; }
	public bool IsArchived { get; set; }
	public DateTime CreatedAt { get; set; }
	public DateTime? UpdatedAt { get; set; }
}