namespace RockPaperScissors.WebApp.Services.Results
{
    public record struct EncryptionResult(string SecretKey, string Hmac)
    {

    }
}
