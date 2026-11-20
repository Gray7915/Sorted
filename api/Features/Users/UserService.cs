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

        var user = new User
        {
            EntraTid = tid,
            EntraOid = oid,
            Email = resolvedEmail,
            Name = string.IsNullOrWhiteSpace(name) ? resolvedEmail : name.Trim(),
        };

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