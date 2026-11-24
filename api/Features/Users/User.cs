using Api.Features.Firms;
using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Users;

public class User : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EntraTid { get; set; }
    public Guid EntraOid { get; set; }
    public Guid FirmId { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";          
    public UserRole Role { get; set; } = UserRole.Staff;
    public decimal? DefaultHourlyRate { get; set; }
    public bool TwoFactorEnabled { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}