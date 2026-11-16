using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Firms;

public record FirmDto(Guid Id, string Name, string? License, int RoundingMinutes, bool AiEnabled);
public record UpdateFirmRequest(string Name, string? License, int RoundingMinutes, bool AiEnabled);
public record CreateFirmRequest(string Name, string? License, int RoundingMinutes, bool AiEnabled);
public static class FirmEndpoints
{

    
    private static readonly int[] AllowedRounding = [1, 5, 6, 10, 15, 30];

    public static void MapFirmEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/firm").WithTags("Firm");

        group.MapGet("/", async (AppDbContext db) =>
        {
            var f = await db.Firms.FirstOrDefaultAsync();   // the filter returns only the caller's firm
            return f is null ? Results.NotFound() : Results.Ok(ToDto(f));
        });

        group.MapPut("/", async (UpdateFirmRequest req, AppDbContext db) =>
        {
            var f = await db.Firms.FirstOrDefaultAsync();
            if (f is null) return Results.NotFound();

            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Name is required."] });
            if (!AllowedRounding.Contains(req.RoundingMinutes))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["roundingMinutes"] = ["Use 1, 5, 6, 10, 15 or 30."] });

            f.Name = req.Name.Trim();
            f.License = req.License?.Trim();
            f.RoundingMinutes = req.RoundingMinutes;
            f.AiEnabled = req.AiEnabled;
            await db.SaveChangesAsync();
            return Results.Ok(ToDto(f));
        });

        group.MapPost("/", async(CreateFirmRequest req, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["Name is required."] });
            if (!AllowedRounding.Contains(req.RoundingMinutes))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["roundingMinutes"] = ["Use 1, 5, 6, 10, 15 or 30."] });

            var firm = new Firm
            {
                Name = req.Name.Trim(),
                License = string.IsNullOrWhiteSpace(req.License) ? null : req.License.Trim(),
                RoundingMinutes = req.RoundingMinutes,
                AiEnabled = req.AiEnabled
            };

            db.Firms.Add(firm);
            await db.SaveChangesAsync();
            return Results.Created("/api/firm", ToDto(firm));
        });
    }

    private static FirmDto ToDto(Firm f) => new(f.Id, f.Name, f.License, f.RoundingMinutes, f.AiEnabled);
}