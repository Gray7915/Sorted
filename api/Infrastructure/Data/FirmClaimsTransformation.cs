using System.Security.Claims;
using Api.Features.Users;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Identity.Web;

namespace Api.Infrastructure.Data;

public class FirmClaimsTransformation : IClaimsTransformation
{
    public const string RoleClaimType = "role";

    private record CachedUser(Guid FirmId, UserRole Role);

    private readonly AppDbContext _db;
    private readonly IMemoryCache _cache;

    public FirmClaimsTransformation(AppDbContext db, IMemoryCache cache)
        => (_db, _cache) = (db, cache);

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identity?.IsAuthenticated != true ||
            principal.HasClaim(c => c.Type == ClaimsTenantProvider.FirmIdClaimType))
            return principal;

        if (!Guid.TryParse(principal.GetObjectId(), out var oid) ||
            !Guid.TryParse(principal.GetTenantId(), out var tid))
            return principal;

        var key = $"user:{tid}:{oid}";

        if (!_cache.TryGetValue(key, out CachedUser? cached) || cached is null)
        {
            cached = await _db.Users
                .IgnoreQueryFilters()
                .Where(u => u.EntraTid == tid && u.EntraOid == oid && u.IsActive)
                .Select(u => new CachedUser(u.FirmId, u.Role))
                .FirstOrDefaultAsync();

            if (cached is null) return principal;

            _cache.Set(key, cached, TimeSpan.FromMinutes(5));
        }

        var identity = new ClaimsIdentity();
        identity.AddClaim(new Claim(ClaimsTenantProvider.FirmIdClaimType, cached.FirmId.ToString()));
        identity.AddClaim(new Claim(RoleClaimType, cached.Role.ToString()));
        principal.AddIdentity(identity);
        return principal;
    }
}