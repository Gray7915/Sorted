namespace Api.Infrastructure.Data;

public interface ITenantProvider
{
    Guid FirmId { get; }
}

// Placeholder until authentication exists. Later, read the firm from the user's claims.
public class DevTenantProvider : ITenantProvider
{
    public Guid FirmId => Guid.Parse("11111111-1111-1111-1111-111111111111");
}