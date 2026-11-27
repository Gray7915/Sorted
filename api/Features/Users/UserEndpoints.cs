using System.Buffers.Text;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Web;

namespace Api.Features.Users;

public record UserDto(Guid Id, string Name, string Email, UserRole Role, bool IsActive);
public record UpdateUserRequest(string Name, UserRole Role, bool IsActive);

public record InviteUserRequest(string Email, UserRole Role);
public record InvitationDto(Guid Id, string Email, UserRole Role, DateTime ExpiresUtc);
public record InvitationCreatedDto(Guid Id, string Email, UserRole Role, DateTime ExpiresUtc, string Token);
public record AcceptInvitationRequest(string Name);
public record SignUpRequest(string FirmName, string Name);
public static class UserEndpoints
{
    public static void MapUserEndpoints(this IEndpointRouteBuilder app)
    {
        // TODO: restrict everything in this group to admins once authentication exists.
        var group = app.MapGroup("/api/users").WithTags("Users").RequireAuthorization("HasFirm").RequireAuthorization("Admin");

        group.MapGet("/", async (AppDbContext db) =>
            await db.Users
                .OrderBy(u => u.Name)
                .Select(u => new UserDto(u.Id, u.Name, u.Email, u.Role, u.IsActive))
                .ToListAsync());

        group.MapPut("/{id:guid}", async (Guid id, UpdateUserRequest req, AppDbContext db) =>
        {
            var user = await db.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user is null) return Results.NotFound();

            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.ValidationProblem(
                    new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            // Never leave a firm without an active admin.
            var losingAdmin = user.Role == UserRole.Admin
                              && (req.Role != UserRole.Admin || !req.IsActive);
            if (losingAdmin)
            {
                var otherAdmins = await db.Users.CountAsync(u =>
                    u.Id != id && u.Role == UserRole.Admin && u.IsActive);
                if (otherAdmins == 0)
                    return Results.ValidationProblem(new Dictionary<string, string[]>
                    { ["role"] = ["The firm must keep at least one active admin."] });
            }

            user.Name = req.Name.Trim();
            user.Role = req.Role;
            user.IsActive = req.IsActive;
            await db.SaveChangesAsync();
            return Results.Ok(ToDto(user));
        });

        // ---- Invitations (sent by an admin) ----

        group.MapGet("/invitations", async (AppDbContext db) =>
            await db.UserInvitations
                .Where(i => i.AcceptedUtc == null && i.ExpiresUtc > DateTime.UtcNow)
                .OrderByDescending(i => i.CreatedUtc)
                .Select(i => new InvitationDto(i.Id, i.Email, i.Role, i.ExpiresUtc))
                .ToListAsync());

        group.MapPost("/invitations", async (InviteUserRequest req, AppDbContext db) =>
        {
            var email = req.Email?.Trim().ToLowerInvariant() ?? "";
            if (!email.Contains('@'))
                return Results.ValidationProblem(
                    new Dictionary<string, string[]> { ["email"] = ["A valid email is required."] });

            if (await db.Users.AnyAsync(u => u.Email == email))
                return Results.ValidationProblem(
                    new Dictionary<string, string[]> { ["email"] = ["That person is already in your firm."] });

            // Replace any pending invitation for the same email.
            var pending = await db.UserInvitations
                .Where(i => i.Email == email && i.AcceptedUtc == null)
                .ToListAsync();
            db.UserInvitations.RemoveRange(pending);

            var token = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));
            var invitation = new UserInvitation
            {
                Email = email,
                Role = req.Role,
                TokenHash = HashToken(token),
                ExpiresUtc = DateTime.UtcNow.AddDays(7)
            };
            db.UserInvitations.Add(invitation);
            await db.SaveChangesAsync();

            // The raw token is returned once. Later, email it instead of returning it.
            return Results.Ok(new InvitationCreatedDto(
                invitation.Id, invitation.Email, invitation.Role, invitation.ExpiresUtc, token));
        });

        group.MapDelete("/invitations/{id:guid}", async (Guid id, AppDbContext db) =>
        {
            var invitation = await db.UserInvitations.FirstOrDefaultAsync(i => i.Id == id);
            if (invitation is null) return Results.NotFound();
            db.UserInvitations.Remove(invitation);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        // ---- Accepting an invitation (called by the invited person, who has no firm context yet) ----

        app.MapPost("/api/invitations/{token}/accept", async (string token, AcceptInvitationRequest req, System.Security.Claims.ClaimsPrincipal principal, AppDbContext db) =>
        {
            if (!Guid.TryParse(principal.GetObjectId(), out var oid) ||
                !Guid.TryParse(principal.GetTenantId(), out var tid))
                return Results.Unauthorized();

            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.ValidationProblem(
                    new Dictionary<string, string[]> { ["name"] = ["Name is required."] });

            var hash = HashToken(token);
            var invitation = await db.UserInvitations.IgnoreQueryFilters()
                .FirstOrDefaultAsync(i => i.TokenHash == hash);

            if (invitation is null || invitation.AcceptedUtc is not null || invitation.ExpiresUtc < DateTime.UtcNow)
                return Results.NotFound();

            if (await db.Users.IgnoreQueryFilters().AnyAsync(u => u.EntraTid == tid && u.EntraOid == oid))
                return Results.Conflict(new { error = "You're already signed up with this Microsoft account." });

            if (await db.Users.IgnoreQueryFilters().AnyAsync(u => u.Email == invitation.Email))
                return Results.Conflict(new { error = "A user with the invited email already exists." });

            var user = new User
            {
                EntraTid = tid,
                EntraOid = oid,
                FirmId = invitation.FirmId,
                Name = req.Name.Trim(),
                Email = invitation.Email,
                Role = invitation.Role
            };
            invitation.AcceptedUtc = DateTime.UtcNow;

            db.Users.Add(user);
            await db.SaveChangesAsync();
            return Results.Ok(ToDto(user));
        }).RequireAuthorization().WithTags("Users");

        app.MapPost("/api/signup", async (SignUpRequest req, ClaimsPrincipal principal, AppDbContext db) =>
        {
            if (!Guid.TryParse(principal.GetObjectId(), out var oid) ||
                !Guid.TryParse(principal.GetTenantId(), out var tid))
                return Results.Unauthorized();

            var errors = new Dictionary<string, string[]>();
            if (string.IsNullOrWhiteSpace(req.FirmName)) errors["firmName"] = ["Firm name is required."];
            if (errors.Count > 0) return Results.ValidationProblem(errors);

            var email = (principal.FindFirstValue("email") ?? principal.FindFirstValue("preferred_username"))
                ?.Trim().ToLowerInvariant();
            if (string.IsNullOrEmpty(email))
                return Results.BadRequest(new { error = "No email on the token." });

            // Already signed up (or already invited and accepted)?
            if (await db.Users.IgnoreQueryFilters().AnyAsync(u =>
                    (u.EntraTid == tid && u.EntraOid == oid) || u.Email == email))
                return Results.Conflict(new { error = "This account already exists." });

            var firm = new Firm { Name = req.FirmName.Trim() };
            var name = principal.FindFirstValue("name") ?? principal.FindFirstValue("preferred_username");

            var user = new User
            {
                EntraTid = tid,
                EntraOid = oid,
                FirmId = firm.Id,
                Name = (name ?? email!).Trim(),   // nothing here reads req.Name
                Email = email!,
                Role = UserRole.Admin
            };

            db.Firms.Add(firm);
            db.Users.Add(user);
            await db.SaveChangesAsync();

            return Results.Ok(ToDto(user));
        }).RequireAuthorization();
    }

    private static string HashToken(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));

    private static UserDto ToDto(User u) => new(u.Id, u.Name, u.Email, u.Role, u.IsActive);
}