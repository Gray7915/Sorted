using Api.Infrastructure.Data;

namespace Api.Features.Matters;

public class Matter : ITenantEntity
{
	public Guid Id { get; set; } = Guid.NewGuid();
	public Guid FirmId { get; set; }
	public string MatterReference { get; set; }
	public string Name { get; set; }
	public Boolean IsArchived { get; set; }
	public DateTime CreatedAt { get; set; }
	public DateTime UpdatedAt { get; set; }
}