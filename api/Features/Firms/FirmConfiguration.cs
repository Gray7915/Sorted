using Api.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Api.Features.Firms;

public class FirmConfiguration : IEntityTypeConfiguration<Firm>
{
    private readonly AppDbContext _db;
    public FirmConfiguration(AppDbContext db) => _db = db;    
    public void Configure(EntityTypeBuilder<Firm> builder)
    {
        builder.HasQueryFilter(f => f.Id == _db.CurrentFirmId);
    } 
}
