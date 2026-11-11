using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Clients;

public record ClientDto(Guid Id, string Name, string? Email, string? Phone, bool IsArchived);
public record SaveClientRequest(string Name, string? Email, string? Phone);

public static class ClientEndpoints
{
    public static void MapClientEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/clients").WithTags("Clients");

        group.MapGet("/", async (AppDbContext db) =>
            await db.Clients
                .Where(c => !c.IsArchived)
                .OrderBy(c => c.Name)
                .Select(c => new ClientDto(c.Id, c.Name, c.Email, c.Phone, c.IsArchived))
                .ToListAsync());

        group.MapGet("/{id:guid}", async (Guid id, AppDbContext db) =>
        {
            var client = await db.Clients.FindAsync(id);
            return client is null ? Results.NotFound() : Results.Ok(ToDto(client));
        });

        group.MapPost("/", async (SaveClientRequest req, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.ValidationProblem(
                    new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            var client = new Client
            {
                Name = req.Name.Trim(),
                Email = req.Email?.Trim(),
                Phone = req.Phone?.Trim()
            };
            db.Clients.Add(client);
            await db.SaveChangesAsync();
            return Results.Created($"/api/clients/{client.Id}", ToDto(client));
        });

        group.MapPut("/{id:guid}", async (Guid id, SaveClientRequest req, AppDbContext db) =>
        {
            var client = await db.Clients.FindAsync(id);
            if (client is null) return Results.NotFound();
            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.ValidationProblem(
                    new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            client.Name = req.Name.Trim();
            client.Email = req.Email?.Trim();
            client.Phone = req.Phone?.Trim();
            await db.SaveChangesAsync();
            return Results.Ok(ToDto(client));
        });

        // Archive instead of deleting. Legal records shouldn't vanish.
        group.MapDelete("/{id:guid}", async (Guid id, AppDbContext db) =>
        {
            var client = await db.Clients.FindAsync(id);
            if (client is null) return Results.NotFound();
            client.IsArchived = true;
            await db.SaveChangesAsync();
            return Results.NoContent();
        });
    }

    private static ClientDto ToDto(Client c) =>
        new(c.Id, c.Name, c.Email, c.Phone, c.IsArchived);
}