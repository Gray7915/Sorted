namespace Api.Features.Firms;

public class Firm
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string? License { get; set; }

    public int RoundingMinutes { get; set; } = 6;

    public bool AiEnabled { get; set; }

    public DateTime CreatedUtc { get; set; } = DateTime.UtcNow;
}