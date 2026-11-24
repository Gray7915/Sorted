using System.Security.Claims;
using Microsoft.AspNetCore.Routing.Tree;

namespace Api.Infrastructure.Data;

public interface ITenantProvider
{
    Guid FirmId { get; }
}

// Placeholder until authentication exists. Later, read the firm from the user's claims.
public class ClaimsTenantProvider : ITenantProvider
{
    public const string FirmIdClaimType = "firm_id";

    private readonly IHttpContextAccessor _httpContextAccessor;

    public ClaimsTenantProvider(IHttpContextAccessor httpContextAccessor) 
        => _httpContextAccessor = httpContextAccessor;

    public Guid FirmId
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;

            if(user?.Identity?.IsAuthenticated != true)
                throw new UnauthorizedAccessException ("No Authenticated User");
            
            var value = user.FindFirstValue(FirmIdClaimType);
        
            if(!Guid.TryParse(value, out var firmId))
                throw new UnauthorizedAccessException ("User has no valid firm id claim");
            
            return firmId;
        }
    }
}