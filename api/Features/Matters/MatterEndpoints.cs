using Api.Infrastructure.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Matters;

public record MatterDataTransferObject(Guid Id, Guid FirmId, string MatterReference, string Name,
    bool IsArchived, DateTime CreatedAt, DateTime UpdatedAt, List<string>? Users, List<string>? Clients,
    List<Guid>? ClientIds = null, List<Guid>? AssignedUserIds = null);

public record UpdateMatterRequest(string MatterReference, string Name, bool IsArchived,
    List<Guid>? ClientIds, List<Guid>? AssignedUserIds);

public record CreateMatterRequest(string MatterReference, string Name,
    List<Guid>? ClientIds, List<Guid>? AssignedUserIds);
public record AssignClientsRequest(List<Guid> ClientIds);
public record AssignUsersRequest(List<Guid> UserIds);
public record MatterListDto(Guid Id, string MatterReference, string Name, bool IsArchived);

public static class MatterEndpoints
{
    public static void MapMatterEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/matters").WithTags("Matters");
        group.MapPost("", CreateMatter);
        group.MapPost("{matterId:guid}/clients", AddClientsToMatter);

        group.MapGet("/", GetMatters);
        group.MapGet("{MatterId:guid}", GetMatter);

        group.MapPut("{matterId:guid}", UpdateMatter);

    }

    private static async Task<Results<Created<MatterDataTransferObject>, BadRequest<string>>> CreateMatter(
        CreateMatterRequest request, AppDbContext db)
    {
        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.MatterReference))
            return TypedResults.BadRequest("Name and matter reference are required.");

        var userIds = (request.AssignedUserIds ?? []).Distinct().ToList();
        var clientIds = (request.ClientIds ?? []).Distinct().ToList();

        // Filtered by firm, so foreign or nonexistent IDs don't count.
        if (await db.Users.CountAsync(u => userIds.Contains(u.Id)) != userIds.Count ||
            await db.Clients.CountAsync(c => clientIds.Contains(c.Id)) != clientIds.Count)
            return TypedResults.BadRequest("One or more users or clients were not found.");

        var now = DateTime.UtcNow;
        var matter = new Matter
        {
            Id = Guid.NewGuid(),
            FirmId = db.CurrentFirmId,
            MatterReference = request.MatterReference.Trim(),
            Name = request.Name.Trim(),
            IsArchived = false,
            CreatedAt = now,
            UpdatedAt = now
        };
        db.Matters.Add(matter);

        foreach (var userId in userIds)
            db.UserToMatter.Add(new UserToMatter
            {
                FirmId = db.CurrentFirmId,
                MatterId = matter.Id,
                UserId = userId,
                AssignedAt = now
            });

        foreach (var clientId in clientIds)
            db.ClientToMatter.Add(new ClientToMatter
            {
                FirmId = db.CurrentFirmId,
                MatterId = matter.Id,
                ClientId = clientId,
                IsPrimary = false,
                CreatedAt = now
            });

        await db.SaveChangesAsync();

        var dto = new MatterDataTransferObject(matter.Id, matter.FirmId, matter.MatterReference,
            matter.Name, matter.IsArchived, matter.CreatedAt, matter.UpdatedAt, [], []);
        return TypedResults.Created($"/api/matters/{matter.Id}", dto);
    }

    private static async Task<Results<NoContent, NotFound, BadRequest<string>>> AddClientsToMatter(
        Guid matterId, AssignClientsRequest request, AppDbContext db)
    {
        if (!await db.Matters.AnyAsync(m => m.Id == matterId))
            return TypedResults.NotFound();

        var clientIds = (request.ClientIds ?? []).Distinct().ToList();

        if (await db.Clients.CountAsync(c => clientIds.Contains(c.Id)) != clientIds.Count)
            return TypedResults.BadRequest("One or more clients were not found.");

        var alreadyLinked = await db.ClientToMatter
            .Where(x => x.MatterId == matterId && clientIds.Contains(x.ClientId))
            .Select(x => x.ClientId)
            .ToListAsync();

        foreach (var clientId in clientIds.Except(alreadyLinked))
            db.ClientToMatter.Add(new ClientToMatter
            {
                FirmId = db.CurrentFirmId,
                MatterId = matterId,
                ClientId = clientId,
                IsPrimary = false,
                CreatedAt = DateTime.UtcNow
            });

        await db.SaveChangesAsync();
        return TypedResults.NoContent();
    }

    private static async Task<Results<Ok<List<MatterListDto>>, BadRequest<string>>> GetMatters(AppDbContext db)
    {
        var matters = await db.Matters
        .Select(matter => new MatterListDto(
            matter.Id,
            matter.MatterReference,
            matter.Name,
            matter.IsArchived
        ))
         .ToListAsync();

        return TypedResults.Ok(matters);
    }

    private static async Task<Results<Ok<MatterDataTransferObject>, NotFound>> GetMatter(Guid MatterId, AppDbContext db)
    {
        var matter = await db.Matters.FirstOrDefaultAsync(x => x.Id == MatterId);
        if (matter is null) return TypedResults.NotFound();

        var users = await (
            from um in db.UserToMatter
            join user in db.Users on um.UserId equals user.Id
            where um.MatterId == MatterId
            select new { user.Id, user.Name }).ToListAsync();

        var clients = await (
            from cm in db.ClientToMatter
            join client in db.Clients on cm.ClientId equals client.Id
            where cm.MatterId == MatterId
            select new { client.Id, client.Name }).ToListAsync();

        return TypedResults.Ok(new MatterDataTransferObject(
            matter.Id, matter.FirmId, matter.MatterReference, matter.Name,
            matter.IsArchived, matter.CreatedAt, matter.UpdatedAt,
            users.Select(u => u.Name).ToList(), clients.Select(c => c.Name).ToList(),
            clients.Select(c => c.Id).ToList(), users.Select(u => u.Id).ToList()));
    }

    private static async Task<Results<Ok<MatterDataTransferObject>, NotFound, BadRequest<string>>> UpdateMatter(
    Guid matterId, UpdateMatterRequest request, AppDbContext db)
    {
        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.MatterReference))
            return TypedResults.BadRequest("Name and matter reference are required.");

        var matter = await db.Matters.FirstOrDefaultAsync(m => m.Id == matterId);
        if (matter is null) return TypedResults.NotFound();

        var clientIds = (request.ClientIds ?? []).Distinct().ToList();
        var userIds = request.AssignedUserIds?.Distinct().ToList();

        if (await db.Clients.CountAsync(c => clientIds.Contains(c.Id)) != clientIds.Count ||
            (userIds is not null &&
             await db.Users.CountAsync(u => userIds.Contains(u.Id)) != userIds.Count))
            return TypedResults.BadRequest("One or more users or clients were not found.");

        var now = DateTime.UtcNow;
        matter.MatterReference = request.MatterReference.Trim();
        matter.Name = request.Name.Trim();
        matter.IsArchived = request.IsArchived;
        matter.UpdatedAt = now;

        // Clients: remove unticked, add newly ticked (existing rows keep their IsPrimary)
        var clientLinks = await db.ClientToMatter.Where(x => x.MatterId == matterId).ToListAsync();
        db.ClientToMatter.RemoveRange(clientLinks.Where(x => !clientIds.Contains(x.ClientId)));
        foreach (var clientId in clientIds.Except(clientLinks.Select(x => x.ClientId)))
            db.ClientToMatter.Add(new ClientToMatter
            {
                FirmId = db.CurrentFirmId,
                MatterId = matterId,
                ClientId = clientId,
                IsPrimary = false,
                CreatedAt = now
            });

        // Users: only touched when the field was sent (non-admins don't send it)
        if (userIds is not null)
        {
            var userLinks = await db.UserToMatter.Where(x => x.MatterId == matterId).ToListAsync();
            db.UserToMatter.RemoveRange(userLinks.Where(x => !userIds.Contains(x.UserId)));
            foreach (var userId in userIds.Except(userLinks.Select(x => x.UserId)))
                db.UserToMatter.Add(new UserToMatter
                {
                    FirmId = db.CurrentFirmId,
                    MatterId = matterId,
                    UserId = userId,
                    AssignedAt = now
                });
        }

        await db.SaveChangesAsync();

        // Re-read the final state so the response reflects what's actually stored
        var users = await (
            from um in db.UserToMatter
            join user in db.Users on um.UserId equals user.Id
            where um.MatterId == matterId
            select new { user.Id, user.Name }).ToListAsync();

        var clients = await (
            from cm in db.ClientToMatter
            join client in db.Clients on cm.ClientId equals client.Id
            where cm.MatterId == matterId
            select new { client.Id, client.Name }).ToListAsync();

        return TypedResults.Ok(new MatterDataTransferObject(
            matter.Id, matter.FirmId, matter.MatterReference, matter.Name,
            matter.IsArchived, matter.CreatedAt, matter.UpdatedAt,
            users.Select(u => u.Name).ToList(), clients.Select(c => c.Name).ToList(),
            clients.Select(c => c.Id).ToList(), users.Select(u => u.Id).ToList()));
    }
}