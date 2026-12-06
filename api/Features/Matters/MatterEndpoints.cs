using Api.Infrastructure.Data;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Matters;

public record MatterDataTransferObject(Guid Id, Guid FirmId, string MatterReference, string Name,
    bool IsArchived, DateTime CreatedAt, DateTime UpdatedAt);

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
            matter.Name, matter.IsArchived, matter.CreatedAt, matter.UpdatedAt);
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

    
}