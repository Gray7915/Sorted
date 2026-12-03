namespace Api.Tests.Features.Users;

public class SignUpEndpointTests(ApiFactory factory) : IntegrationTestBase(factory)
{
    [Fact]
    public async Task SignUp_CreatesFirmAndAdmin_ThenRejectsDuplicate()
    {
        var client = Factory.ClientFor(Guid.NewGuid(), Guid.NewGuid(), "owner@example.com", "Owner");

        var first = await client.PostAsJsonAsync("/api/signup", new SignUpRequest("Acme LLP", "ignored"), J);
        first.StatusCode.Should().Be(HttpStatusCode.OK);
        (await first.Content.ReadFromJsonAsync<UserDto>(J))!.Role.Should().Be(UserRole.Admin);

        var second = await client.PostAsJsonAsync("/api/signup", new SignUpRequest("Acme LLP", "x"), J);
        second.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task SignUp_EmptyFirmName_Returns400()
    {
        var client = Factory.ClientFor(Guid.NewGuid(), Guid.NewGuid(), "owner@example.com");
        var res = await client.PostAsJsonAsync("/api/signup", new SignUpRequest("  ", "x"), J);
        res.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}