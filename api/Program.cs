using Api.Features.Clients;
using Api.Features.Firms;
using Api.Features.Users;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Web;
using System.Security.Claims;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddMicrosoftIdentityWebApiAuthentication(builder.Configuration, "AzureAd");
builder.Services.AddAuthorization();
builder.Services.AddOpenApi();
builder.Services.AddScoped<ITenantProvider, DevTenantProvider>();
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

    return Results.Ok(new { user.Id, user.Name, user.Email });
}).RequireAuthorization();

app.Run();

public partial class Program{}
