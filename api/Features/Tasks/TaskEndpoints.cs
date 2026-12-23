using System.CodeDom;
using Api.Infrastructure.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using Org.BouncyCastle.Ocsp;

namespace Api.Features.Tasks;

public record TaskDto(Guid Id, Guid MatterId, string? MatterName, Guid? AssignedUserId, Guid CreatedByUserId,
	string Title, string? Description, TaskItemStatus Status, TaskPriority Priority,
	DateTime? DueDate, DateTime? CompletedAt, bool IsArchived, DateTime CreatedAt, DateTime? UpdatedAt);

public record CreateTaskRequest(Guid MatterId, string Title, string? Description,
	Guid? AssignedUserId, TaskPriority Priority, DateTime? DueDate);
public record UpdateTaskRequest(string Title, string? Description, Guid? AssignedUserId,
	TaskItemStatus Status, TaskPriority Priority, DateTime? DueDate, bool IsArchived);
public record UpdateStatusRequest(TaskItemStatus Status);
public static class TaskEndpoints
{
	public static void MapTaskEndpoints(this IEndpointRouteBuilder app)
	{
		var group = app.MapGroup("/api/tasks").WithTags("Tasks");

		group.MapGet("/", ListTasks);
		group.MapPost("", CreateTask);
		group.MapGet("{taskId:guid}", GetTask);
		group.MapPut("{taskId:guid}", UpdateTask);
		group.MapPut("{taskId:guid}/status", UpdateStatus);
	}

	private static async Task<Ok<List<TaskDto>>> ListTasks(AppDbContext db, Guid? matterId = null,
	Guid? assignedUserId = null, bool includeArchived = false)
	{
		var query = db.Tasks.AsQueryable();

		if (!includeArchived)
			query = query.Where(t => !t.IsArchived);

		if (matterId is not null)
			query = query.Where(t => t.MatterId == matterId);

		if (assignedUserId is not null)
			query = query.Where(t => t.AssignedUserId == assignedUserId);

		var tasks = await (
			from t in query
			join m in db.Matters on t.MatterId equals m.Id
			orderby t.DueDate == null, t.DueDate, t.Priority
			select new TaskDto(t.Id, t.MatterId, m.Name, t.AssignedUserId, t.CreatedByUserId,
				t.Title, t.Description, t.Status, t.Priority, t.DueDate, t.CompletedAt, t.IsArchived,
				t.CreatedAt, t.UpdatedAt)).ToListAsync();

		return TypedResults.Ok(tasks);
	}

	private static async Task<Results<Created<TaskDto>, BadRequest<string>>> CreateTask(CreateTaskRequest request, AppDbContext db)
	{
		if (string.IsNullOrWhiteSpace(request.Title))
			return TypedResults.BadRequest("Task title is required.");

		if (!await db.Users.AnyAsync(u => u.Id == request.AssignedUserId) ||
			!await db.Matters.AnyAsync(m => m.Id == request.MatterId))
		{
			return TypedResults.BadRequest("One or more users or clients were not found.");
		}

		var now = DateTime.UtcNow;
		var task = new TaskItem
		{
			Id = Guid.NewGuid(),
			FirmId = db.CurrentFirmId,
			MatterId = request.MatterId,
			AssignedUserId = request.AssignedUserId,
			CreatedByUserId = request.AssignedUserId.Value, //gotta fix this
			Title = request.Title,
			Description = request.Description,
			Status = TaskItemStatus.NotStarted,
			Priority = request.Priority,
			DueDate = request.DueDate is { } due ? DateTime.SpecifyKind(due, DateTimeKind.Utc) : null,
			IsArchived = false,
			CreatedAt = now,
			UpdatedAt = now
		};
		db.Tasks.Add(task);

		await db.SaveChangesAsync();
		var dto = new TaskDto(task.Id, task.MatterId, "", task.AssignedUserId, task.CreatedByUserId,
				task.Title, task.Description, task.Status, task.Priority, task.DueDate,
				task.CompletedAt, task.IsArchived, task.CreatedAt, task.UpdatedAt
			);

		return TypedResults.Created($"/api/tasks/{task.Id}", dto);
	}

	private static async Task<Results<Ok<TaskDto>, NotFound>> GetTask(Guid taskId, AppDbContext db)
	{
		var dto = await (
			from task in db.Tasks
			join matter in db.Matters on task.MatterId equals matter.Id
			where task.Id == taskId
			select new TaskDto(
				task.Id, task.MatterId, matter.Name, task.AssignedUserId, task.CreatedByUserId,
				task.Title, task.Description, task.Status, task.Priority,
				task.DueDate, task.CompletedAt, task.IsArchived, task.CreatedAt, task.UpdatedAt))
			.FirstOrDefaultAsync();

		return dto is null ? TypedResults.NotFound() : TypedResults.Ok(dto);
	}

	private static async Task<Results<NoContent, NotFound, BadRequest<string>>> UpdateTask(
		Guid taskId, UpdateTaskRequest request, AppDbContext db)
	{
		var task = await db.Tasks.FirstOrDefaultAsync(x => x.Id == taskId);
		if (task is null) return TypedResults.NotFound();

		if (string.IsNullOrWhiteSpace(request.Title))
			return TypedResults.BadRequest("Task title is required.");

		if (request.AssignedUserId is not null &&
			!await db.Users.AnyAsync(u => u.Id == request.AssignedUserId))
			return TypedResults.BadRequest("Assigned user not found.");

		task.Title = request.Title.Trim();
		task.Description = request.Description;
		task.AssignedUserId = request.AssignedUserId;
		task.Status = request.Status;
		task.Priority = request.Priority;
		task.DueDate = request.DueDate is { } due
			? DateTime.SpecifyKind(due, DateTimeKind.Utc)
			: null;
		task.IsArchived = request.IsArchived;
		task.UpdatedAt = DateTime.UtcNow;

		await db.SaveChangesAsync();
		return TypedResults.NoContent();
	}

	private static async Task<Results<NoContent, NotFound>> UpdateStatus(
	Guid taskId, UpdateStatusRequest request, AppDbContext db)
	{
		var task = await db.Tasks.FirstOrDefaultAsync(x => x.Id == taskId);
		if (task is null) return TypedResults.NotFound();

		if (request.Status != TaskItemStatus.Done)
			task.CompletedAt = null;
		else if (task.Status != TaskItemStatus.Done)
			task.CompletedAt = DateTime.UtcNow;

		task.Status = request.Status;
		task.UpdatedAt = DateTime.UtcNow;
		await db.SaveChangesAsync();
		return TypedResults.NoContent();
	}
}
