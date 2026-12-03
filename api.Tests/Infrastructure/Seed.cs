using Api.Tests.Infrastructure;

public static class Seed
{
    public static async Task<(HttpClient Client, Firm Firm, User User)> SeedUserAsync(
        this ApiFactory factory, UserRole role = UserRole.Admin, Firm? firm = null, bool isActive = true)
    {
        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        firm ??= new Firm { Name = "Test Firm" };
        if (!await db.Firms.IgnoreQueryFilters().AnyAsync(f => f.Id == firm.Id)) db.Firms.Add(firm);

        var user = new User
        {
            EntraOid = Guid.NewGuid(), EntraTid = Guid.NewGuid(),
            FirmId = firm.Id, Name = $"{role} user",
            Email = $"{Guid.NewGuid():N}@example.com", Role = role, IsActive = isActive
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        return (factory.ClientFor(user.EntraOid, user.EntraTid, user.Email, user.Name), firm, user);
    }
}