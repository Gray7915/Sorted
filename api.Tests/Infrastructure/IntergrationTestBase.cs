namespace Api.Tests.Infrastructure;

[Collection("Database")]
public abstract class IntegrationTestBase(ApiFactory factory) : IAsyncLifetime
{
	protected ApiFactory Factory => factory;

	protected static readonly UserRole NonAdmin = UserRole.Staff;

	protected static readonly JsonSerializerOptions J = ApiFactory.Json;

	public virtual Task InitializeAsync() => factory.ResetDbAsync();
	public virtual Task DisposeAsync() => Task.CompletedTask;
}