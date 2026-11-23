public class GoogleConnection
{
    public Guid Id { get; set; }
    public string UserOid { get; set; } = "";          // Entra object id (or swap for your User.Id)
    public string EncryptedRefreshToken { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}