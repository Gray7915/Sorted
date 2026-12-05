using System.CodeDom;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Matters;

public record MatterDataTransfer(Guid id, Guid FirmId, string MatterReference, string Name, Boolean IsArchived, DateTime CreatedAt, DateTime updatedAt);
public record SaveMatterRequest(string Name);

public static class MatterEndpoints
{
    public static void MapMatterEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/matters").WithTags("Matters");

        
    }
}