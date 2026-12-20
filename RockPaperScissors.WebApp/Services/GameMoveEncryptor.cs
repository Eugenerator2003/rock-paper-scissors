using RockPaperScissors.WebApp.Game;
using RockPaperScissors.WebApp.Services.Results;
using System.Security.Cryptography;
using System.Text;

namespace RockPaperScissors.WebApp.Services
{
    public class GameMoveEncryptor
    {
        private readonly SHA3_256 algorithm;

        public GameMoveEncryptor()
        {
            algorithm = SHA3_256.Create();
        }

        public EncryptionResult EncryptMove(Move move)
        {
            var key = RandomNumberGenerator.GetHexString(32).ToLower();
            var mixedBytes = Encoding.UTF8.GetBytes(move.Name + key);
            var hmacBytes = algorithm.ComputeHash(mixedBytes);
            var hmac = Convert.ToHexString(hmacBytes).ToLower();
            return new EncryptionResult(key, hmac);
        }
    }
}
