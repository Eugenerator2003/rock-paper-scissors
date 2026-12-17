using RockPaperScissors.WebApp.Game;
using System.Security.Cryptography;
using System.Text;

namespace RockPaperScissors.WebApp.Services
{
    public class GameMoveEncryptor
    {
        public static string GenerateSecretKey()
        {
            int length = 16;
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < length; i++)
            {
                var c = (char)Random.Shared.Next(char.MinValue, char.MaxValue);
                sb.Append(c);
            }
            return sb.ToString();
        }

        private readonly SHA3_256 algorithm;

        public GameMoveEncryptor()
        {
            algorithm = SHA3_256.Create();
        }

        public EncryptionResult EncryptMove(Move move)
        {
            var key = GenerateSecretKey();
            var mixedBytes = Encoding.UTF8.GetBytes(move.Name + key);
            var hmacBytes = algorithm.ComputeHash(mixedBytes);
            var hmac = Encoding.UTF8.GetString(hmacBytes);
            return new EncryptionResult(key, hmac);
        }
    }
}
