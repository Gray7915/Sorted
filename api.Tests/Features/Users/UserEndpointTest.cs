namespace Api.Tests.Features.Users;

public class UserEndpointTests(ApiFactory factory) : IntegrationTestBase(factory)
{
	// ---------- authorization ----------

	[Theory]
	[InlineData(UserRole.Provider)]
	[InlineData(UserRole.Staff)]
	public async Task List_NonAdminRoles_Return403(UserRole role)
	{
		var (client, _, _) = await Factory.SeedUserAsync(role);
		var res = await client.GetAsync("/api/users");
		res.StatusCode.Should().Be(HttpStatusCode.Forbidden);
	}

	[Fact]
	public async Task List_Anonymous_Returns401()
	{
		var res = await Factory.CreateClient().GetAsync("/api/users");
		res.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
	}

	[Fact]
	public async Task List_NonAdmin_Returns403()
	{
		var (client, _, _) = await Factory.SeedUserAsync(NonAdmin);
		var res = await client.GetAsync("/api/users");
		res.StatusCode.Should().Be(HttpStatusCode.Forbidden);
	}

	[Fact]
	public async Task List_OnlyReturnsUsersFromOwnFirm()
	{
		var (adminA, firmA, _) = await Factory.SeedUserAsync();
		await Factory.SeedUserAsync(NonAdmin, firmA);
		await Factory.SeedUserAsync();   // different firm

		var users = await adminA.GetFromJsonAsync<List<UserDto>>("/api/users", J);

		users.Should().HaveCount(2);
	}

	// ---------- update ----------

	[Fact]
	public async Task Update_CannotDemoteLastAdmin()
	{
		var (admin, _, user) = await Factory.SeedUserAsync();

		var res = await admin.PutAsJsonAsync($"/api/users/{user.Id}",
			new UpdateUserRequest("Me", NonAdmin, true), J);

		res.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		(await res.Content.ReadAsStringAsync()).Should().Contain("at least one active admin");
	}

	[Fact]
	public async Task Update_CanDemoteAdmin_WhenAnotherAdminExists()
	{
		var (admin, firm, user) = await Factory.SeedUserAsync();
		await Factory.SeedUserAsync(UserRole.Admin, firm);

		var res = await admin.PutAsJsonAsync($"/api/users/{user.Id}",
			new UpdateUserRequest("Me", NonAdmin, true), J);

		res.StatusCode.Should().Be(HttpStatusCode.OK);
	}

	[Fact]
	public async Task Update_UserInAnotherFirm_Returns404()
	{
		var (adminA, _, _) = await Factory.SeedUserAsync();
		var (_, _, userB) = await Factory.SeedUserAsync();

		var res = await adminA.PutAsJsonAsync($"/api/users/{userB.Id}",
			new UpdateUserRequest("Hacked", UserRole.Admin, true), J);

		res.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}

	[Fact]
	public async Task Update_EmptyName_Returns400()
	{
		var (admin, _, user) = await Factory.SeedUserAsync();

		var res = await admin.PutAsJsonAsync($"/api/users/{user.Id}",
			new UpdateUserRequest("  ", UserRole.Admin, true), J);

		res.StatusCode.Should().Be(HttpStatusCode.BadRequest);
	}
}