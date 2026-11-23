using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Caching.Memory;

public static class GoogleEndpoints
{
    private record PendingAuth(string UserOid, string CodeVerifier);

    public static void MapGoogleEndpoints(this IEndpointRouteBuilder app)
    {
        var g = app.MapGroup("/api/google");
        g.MapPost("/connect", Connect).RequireAuthorization();
        g.MapGet("/callback", Callback).AllowAnonymous();
    }

    private static string Base64Url(byte[] b) =>
        Convert.ToBase64String(b).TrimEnd('=').Replace('+', '-').Replace('/', '_');

    private static IResult Connect(ClaimsPrincipal user, IConfiguration cfg, IMemoryCache cache)
    {
        var oid = user.FindFirstValue("oid")
                  ?? user.FindFirstValue("http://schemas.microsoft.com/identity/claims/objectidentifier");
        if (oid is null) return Results.Unauthorized();

        var state = Base64Url(RandomNumberGenerator.GetBytes(32));
        var verifier = Base64Url(RandomNumberGenerator.GetBytes(32));
        var challenge = Base64Url(SHA256.HashData(Encoding.ASCII.GetBytes(verifier)));

        cache.Set($"gstate:{state}", new PendingAuth(oid, verifier), TimeSpan.FromMinutes(10));

        var url = QueryHelpers.AddQueryString("https://accounts.google.com/o/oauth2/v2/auth",
            new Dictionary<string, string?>
            {
                ["client_id"] = cfg["Google:ClientId"],
                ["redirect_uri"] = cfg["Google:RedirectUri"],
                ["response_type"] = "code",
                ["scope"] = "https://www.googleapis.com/auth/gmail.readonly",
                ["state"] = state,
                ["access_type"] = "offline",
                ["prompt"] = "consent",
                ["code_challenge"] = challenge,
                ["code_challenge_method"] = "S256"
            });

        return Results.Ok(new { url });
    }

    private static async Task<IResult> Callback(
        string? code, string? state, string? error,
        IConfiguration cfg, IMemoryCache cache, IHttpClientFactory httpFactory,
        CancellationToken ct)
    {
        var front = cfg["App:FrontendUrl"];
        IResult Fail() => Results.Redirect($"{front}/?gmail=error");

        if (error != null || code is null || state is null) return Fail();

        if (!cache.TryGetValue($"gstate:{state}", out PendingAuth? pending) || pending is null) return Fail();
        cache.Remove($"gstate:{state}");

        var resp = await httpFactory.CreateClient().PostAsync(
            "https://oauth2.googleapis.com/token",
            new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["client_id"] = cfg["Google:ClientId"]!,
                ["client_secret"] = cfg["Google:ClientSecret"]!,
                ["code"] = code,
                ["code_verifier"] = pending.CodeVerifier,
                ["grant_type"] = "authorization_code",
                ["redirect_uri"] = cfg["Google:RedirectUri"]!
            }), ct);

        if (!resp.IsSuccessStatusCode) return Fail();

        using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync(ct));
        if (!doc.RootElement.TryGetProperty("refresh_token", out var rt) || rt.GetString() is not { } refresh)
            return Fail();

        // Dev only: held in memory, lost on restart
        cache.Set($"gtoken:{pending.UserOid}", refresh);

        return Results.Redirect($"{front}/?gmail=connected");
    }
}