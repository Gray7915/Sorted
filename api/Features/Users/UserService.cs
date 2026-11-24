using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Api.Features.Users;

public class UserService(AppDbContext db, ILogger<UserService> logger)
{
    public async Task<User> GetOrCreateAsync(
        Guid tid, Guid oid, string? email, string? name, string? preferredUsername)
    {

        var existing = await Find(tid, oid);
        if (existing is not null) return existing;

        var resolvedEmail = (email ?? preferredUsername ?? $"{oid}@unknown.local")
            .Trim().ToLowerInvariant();

        var invite = await db.UserInvitations
            .IgnoreQueryFilters()   // the tenant filter would call CurrentFirmId and throw
            .Where(i => i.Email == resolvedEmail
                        && i.AcceptedUtc == null
                        && i.ExpiresUtc > DateTime.UtcNow)
            .OrderByDescending(i => i.CreatedUtc)
            .FirstOrDefaultAsync();

        if (invite is null) return null;   // no invitation, no firm, no account

        var user = new User
        {
            EntraTid = tid,
            EntraOid = oid,
            FirmId = invite.FirmId,        // explicit, so SaveChanges won't stamp it
            Role = invite.Role,
            Email = resolvedEmail,
            Name = string.IsNullOrWhiteSpace(name) ? resolvedEmail : name.Trim(),
        };

        invite.AcceptedUtc = DateTime.UtcNow;
        db.Users.Add(user);
        try
        {
            await db.SaveChangesAsync();
            return user;
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Creating user failed: {Inner}", ex.InnerException?.Message);
            db.Entry(user).State = EntityState.Detached;

            var raced = await Find(tid, oid);
            if (raced is not null) return raced;
            throw;   // rethrow the real error instead of hiding it
        }
    }

    private Task<User?> Find(Guid tid, Guid oid) =>
        db.Users.IgnoreQueryFilters()
            .FirstOrDefaultAsync(u => u.EntraTid == tid && u.EntraOid == oid);
}