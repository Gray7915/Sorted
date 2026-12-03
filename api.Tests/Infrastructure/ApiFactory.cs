using Microsoft.AspNetCore.Authentication;
using Npgsql;
using Respawn;
using Respawn.Graph;
using Testcontainers.PostgreSql;

namespace Api.Tests.Infrastructure;

public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _pg = new PostgreSqlBuilder("postgres:17").Build();
    private Respawner _respawner = null!;

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    public async Task InitializeAsync()
    {
        await _pg.StartAsync();   // must finish before the host is built

        using (var scope = Services.CreateScope())   // first use of Services builds the host
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await db.Database.MigrateAsync();
        }

        await using var conn = new NpgsqlConnection(_pg.GetConnectionString());
        await conn.OpenAsync();
        _respawner = await Respawner.CreateAsync(conn, new RespawnerOptions
        {
            DbAdapter = DbAdapter.Postgres,
            SchemasToInclude = ["public"],
            TablesToIgnore = [new Table("__EFMigrationsHistory")]
        });
    }

    public async Task ResetDbAsync()
    {
        await using var conn = new NpgsqlConnection(_pg.GetConnectionString());
        await conn.OpenAsync();
        await _respawner.ResetAsync(conn);
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Program.cs reads this while registering AppDbContext, so no RemoveAll needed.
        builder.UseSetting("ConnectionStrings:Default", _pg.GetConnectionString());

        // Dummy values so AddMicrosoftIdentityWebApiAuthentication doesn't throw.
        builder.UseSetting("AzureAd:Instance", "https://login.microsoftonline.com/");
        builder.UseSetting("AzureAd:TenantId", Guid.NewGuid().ToString());
        builder.UseSetting("AzureAd:ClientId", Guid.NewGuid().ToString());

        builder.ConfigureServices(services =>
        {
            services.AddAuthentication(o =>
            {
                o.DefaultScheme = TestAuthHandler.SchemeName;
                o.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                o.DefaultChallengeScheme = TestAuthHandler.SchemeName;
            }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.SchemeName, _ => { });
        });
    }

    public HttpClient ClientFor(Guid oid, Guid tid, string email = "test@example.com", string name = "Test User")
    {
        var c = CreateClient();
        c.DefaultRequestHeaders.Add("X-Test-Oid", oid.ToString());
        c.DefaultRequestHeaders.Add("X-Test-Tid", tid.ToString());
        c.DefaultRequestHeaders.Add("X-Test-Email", email);
        c.DefaultRequestHeaders.Add("X-Test-Name", name);
        return c;
    }

    // xUnit v2 lifetime. Explicit, because the base class already has ValueTask DisposeAsync().
    async Task IAsyncLifetime.DisposeAsync() => await _pg.DisposeAsync();
}