using System.CodeDom;
using Api.Infrastructure.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Tasks;

public record TaskDto(Guid Id, Guid MatterId, Guid? AssignedUserId, Guid CreatedByUserId,
	string Title, string? Description, TaskItemStatus Status, TaskPriority Priority,
	DateTime? DueDate, DateTime? CompletedAt, bool IsArchived, DateTime CreatedAt, DateTime? UpdatedAt);
public record CreateTaskRequest(Guid MatterId, string Title, string? Description,
	Guid? AssignedUserId, TaskPriority Priority, DateTime? DueDate);
public record UpdateTaskRequest(string Title, string? Description, Guid? AssignedUserId,
	TaskItemStatus Status, TaskPriority Priority, DateTime? DueDate);

public static class TaskEndpoints
{
	public static void MapTaskEndpoints(this IEndpointRouteBuilder app)
	{
		var group = app.MapGroup("/api/tasks").WithTags("Tasks");

		group.MapGet("/", ListTasks);
	}

	private static async Task<Ok<List<TaskDto>>> ListTasks(AppDbContext db, Guid? matterId = null,
	Guid? assignedUserId = null, bool includeArchived = false)
	{
		var query = db.Tasks.AsQueryable();

		if (!includeArchived) query = query.Where(t => !t.IsArchived);
		if (matterId is not null) query = query.Where(t => t.MatterId == matterId);
		if (assignedUserId is not null) query = query.Where(t => t.AssignedUserId == assignedUserId);

		var tasks = await query
			.OrderBy(t => t.DueDate == null)
			.ThenBy(t => t.DueDate)
			.ThenBy(t => t.Priority)
			.Select(t => new TaskDto(
				t.Id, t.MatterId, t.AssignedUserId, t.CreatedByUserId,
				t.Title, t.Description, t.Status, t.Priority,
				t.DueDate, t.CompletedAt, t.IsArchived, t.CreatedAt, t.UpdatedAt))
			.ToListAsync();

		return TypedResults.Ok(tasks);
	}
}
