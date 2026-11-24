using System.Security.Claims;
using Google.Apis.Auth.OAuth2;
using Google.Apis.Auth.OAuth2.Flows;
using Google.Apis.Auth.OAuth2.Responses;
using Google.Apis.Gmail.v1;
using Google.Apis.Services;
using Google.Apis.Util;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Identity.Web;

public static class GmailEndpoints
{
    public static void MapGmailEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/gmail/messages", GetMessages).RequireAuthorization();
    }

    private static async Task<IResult> GetMessages(
        ClaimsPrincipal user, IConfiguration cfg, IMemoryCache cache,
        int max = 10, CancellationToken ct = default)
    {
        var oid = user.GetObjectId();
        var tid = user.GetTenantId();
        if (oid is null || tid is null) return Results.Unauthorized();
        var key = $"gtoken:{user.GetTenantId()}:{user.GetObjectId()}";
        if (!cache.TryGetValue(key, out string? refresh) || refresh is null)
            return Results.Json(new { error = "gmail_not_connected" }, statusCode: 409);

        var flow = new GoogleAuthorizationCodeFlow(new GoogleAuthorizationCodeFlow.Initializer
        {
            ClientSecrets = new ClientSecrets
            {
                ClientId = cfg["Google:ClientId"],
                ClientSecret = cfg["Google:ClientSecret"]
            },
            Scopes = new[] { GmailService.Scope.GmailReadonly }
        });

        var credential = new UserCredential(flow, oid, new TokenResponse { RefreshToken = refresh });

        using var gmail = new Google.Apis.Gmail.v1.GmailService(new BaseClientService.Initializer
        {
            HttpClientInitializer = credential,
            ApplicationName = "Sorted"
        });

        try
        {
            var list = gmail.Users.Messages.List("me");
            list.MaxResults = Math.Clamp(max, 1, 25);
            list.LabelIds = new Repeatable<string>(new[] { "INBOX" });
            var listed = await list.ExecuteAsync(ct);

            if (listed.Messages is null) return Results.Ok(Array.Empty<object>());

            var tasks = listed.Messages.Select(async m =>
            {
                var get = gmail.Users.Messages.Get("me", m.Id);
                get.Format = Google.Apis.Gmail.v1.UsersResource.MessagesResource.GetRequest.FormatEnum.Metadata;
                get.MetadataHeaders = new Repeatable<string>(new[] { "From", "Subject", "Date" });
                var msg = await get.ExecuteAsync(ct);

                string? H(string name) =>
                    msg.Payload?.Headers?.FirstOrDefault(h => h.Name == name)?.Value;

                return new
                {
                    id = msg.Id,
                    from = H("From"),
                    subject = H("Subject"),
                    date = H("Date"),
                    snippet = msg.Snippet
                };
            });

            return Results.Ok(await Task.WhenAll(tasks));
        }
        catch (TokenResponseException)
        {
            // Refresh token revoked or expired (e.g. 7-day limit in Testing mode)
            cache.Remove(key);
            return Results.Json(new { error = "gmail_not_connected" }, statusCode: 409);
        }
    }
}