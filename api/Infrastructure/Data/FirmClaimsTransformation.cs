using System.Security.Claims;
using Api.Features.Users;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Identity.Web;

namespace Api.Infrastructure.Data;

public class FirmClaimsTransformation : IClaimsTransformation
{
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

        var key = $"firm:{tid}:{oid}";

        if (!_cache.TryGetValue(key, out Guid firmId))
        {
            var found = await _db.Users
                .IgnoreQueryFilters()
                .Where(u => u.EntraTid == tid && u.EntraOid == oid && u.IsActive)
                .Select(u => (Guid?)u.FirmId)
                .FirstOrDefaultAsync();

            if (found is null) return principal;   

            firmId = found.Value;
            _cache.Set(key, firmId, TimeSpan.FromMinutes(5));
        }

        var identity = new ClaimsIdentity();
        identity.AddClaim(new Claim(ClaimsTenantProvider.FirmIdClaimType, firmId.ToString()));
        principal.AddIdentity(identity);
        return principal;
    }
}