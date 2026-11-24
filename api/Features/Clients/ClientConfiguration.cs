using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Clients;
public class ClientConfiguration : IEntityTypeConfiguration<Client>
{
    private readonly AppDbContext _db;
    public ClientConfiguration(AppDbContext db) => _db = db;

    public void Configure(EntityTypeBuilder<Client> builder)
    {
        builder.HasQueryFilter(c => c.FirmId == _db.CurrentFirmId);
        builder.HasIndex(c => new { c.FirmId, c.Name });
    } 
}