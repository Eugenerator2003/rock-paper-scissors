namespace RockPaperScissors.WebApp.Services
{
    public record struct EncryptionResult(string SecretKey, string Hmac)
    {

    }
}
