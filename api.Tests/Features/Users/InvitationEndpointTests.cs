namespace Api.Tests.Features.Users;

public class InvitationEndpointTests(ApiFactory factory) : IntegrationTestBase(factory)
{
    [Fact]
    public async Task Invite_ExistingEmail_Returns400()
    {
        var (admin, _, user) = await Factory.SeedUserAsync();

        var res = await admin.PostAsJsonAsync("/api/users/invitations",
            new InviteUserRequest(user.Email, NonAdmin), J);

        res.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Invite_SecondInviteForSameEmail_ReplacesFirst()
    {
        var (admin, _, _) = await Factory.SeedUserAsync();
        var req = new InviteUserRequest("new@example.com", NonAdmin);

        await admin.PostAsJsonAsync("/api/users/invitations", req, J);
        await admin.PostAsJsonAsync("/api/users/invitations", req, J);

        var list = await admin.GetFromJsonAsync<List<InvitationDto>>("/api/users/invitations", J);
        list.Should().ContainSingle();
    }

    [Fact]
    public async Task AcceptInvitation_FullFlow()
    {
        var (admin, _, _) = await Factory.SeedUserAsync();

        var created = await (await admin.PostAsJsonAsync("/api/users/invitations",
            new InviteUserRequest("new@example.com", NonAdmin), J))
            .Content.ReadFromJsonAsync<InvitationCreatedDto>(J);

        var newcomer = Factory.ClientFor(Guid.NewGuid(), Guid.NewGuid(), "new@example.com");

        var res = await newcomer.PostAsJsonAsync($"/api/invitations/{created!.Token}/accept",
            new AcceptInvitationRequest("New Person"), J);

        res.StatusCode.Should().Be(HttpStatusCode.OK);
        (await res.Content.ReadFromJsonAsync<UserDto>(J))!.Role.Should().Be(NonAdmin);

        // Token is single use
        var again = await newcomer.PostAsJsonAsync($"/api/invitations/{created.Token}/accept",
            new AcceptInvitationRequest("New Person"), J);
        again.StatusCode.Should().BeOneOf(HttpStatusCode.NotFound, HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task AcceptInvitation_BadToken_Returns404()
    {
        var newcomer = Factory.ClientFor(Guid.NewGuid(), Guid.NewGuid());
        var res = await newcomer.PostAsJsonAsync("/api/invitations/not-a-real-token/accept",
            new AcceptInvitationRequest("X"), J);
        res.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}