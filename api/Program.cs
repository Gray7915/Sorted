using Api.Features.Clients;
using Api.Features.Firms;
using Api.Features.Matters;
using Api.Features.Tasks;
using Api.Features.Users;
using Api.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Web;
using System.Security.Claims;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddMicrosoftIdentityWebApiAuthentication(builder.Configuration, "AzureAd");
builder.Services.AddOpenApi();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ITenantProvider, ClaimsTenantProvider>();
builder.Services.AddScoped<IClaimsTransformation, FirmClaimsTransformation>();
builder.Services.AddScoped<UserService>();
builder.Services.AddDbContext<AppDbContext>
(options => options.UseNpgsql(builder.Configuration.GetConnectionString("Default")));
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()));

builder.Services.AddMemoryCache();
builder.Services.AddHttpClient();

builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
    .AddPolicy("HasFirm", p => p.RequireAuthenticatedUser().RequireClaim("firm_id"))
    .AddPolicy("Admin", p => p.RequireAuthenticatedUser().RequireClaim("firm_id").RequireClaim("role", "Admin"));


var app = builder.Build();

if (!app.Environment.IsDevelopment())
    app.UseHttpsRedirection();

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapClientEndpoints();
app.MapFirmEndpoints();
app.MapUserEndpoints();
app.MapGoogleEndpoints();
app.MapGmailEndpoints();
app.MapMatterEndpoints();
app.MapTaskEndpoints();

app.MapGet("/api/me", async (ClaimsPrincipal principal, UserService users) =>
{
    if (!Guid.TryParse(principal.GetObjectId(), out var oid) ||
        !Guid.TryParse(principal.GetTenantId(), out var tid))
        return Results.Unauthorized();

    var user = await users.GetOrCreateAsync(
        tid, oid,
        principal.FindFirstValue("email"),
        principal.FindFirstValue("name"),
        principal.FindFirstValue("preferred_username"));

    if (user is null)
        return Results.Json(new { error = "no_invitation" }, statusCode: 403);

    return Results.Ok(new { user.Id, user.Name, user.Email, user.Role});
}).RequireAuthorization();

app.Run();

public partial class Program { }
