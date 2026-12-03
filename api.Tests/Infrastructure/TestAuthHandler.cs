using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

public class TestAuthHandler(
	IOptionsMonitor<AuthenticationSchemeOptions> options,
	ILoggerFactory logger,
	UrlEncoder encoder)
	: AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
	public const string SchemeName = "Test";

	protected override Task<AuthenticateResult> HandleAuthenticateAsync()
	{
		// No header = anonymous, so [Authorize] produces a 401.
		if (!Request.Headers.TryGetValue("X-Test-Oid", out var oid))
			return Task.FromResult(AuthenticateResult.NoResult());

		var claims = new List<Claim>
		{
			new("oid", oid.ToString()),
			new("tid", Request.Headers["X-Test-Tid"].ToString()),
			new("email", Request.Headers["X-Test-Email"].ToString()),
			new("name", Request.Headers["X-Test-Name"].ToString()),
		};

		var identity = new ClaimsIdentity(claims, SchemeName);
		var ticket = new AuthenticationTicket(new ClaimsPrincipal(identity), SchemeName);
		return Task.FromResult(AuthenticateResult.Success(ticket));
	}
}