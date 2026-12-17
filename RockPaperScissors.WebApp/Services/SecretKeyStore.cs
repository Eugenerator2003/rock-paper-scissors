using RockPaperScissors.WebApp.Game;
using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;

namespace RockPaperScissors.WebApp.Services
{
    public class SecretKeyStore
    {
        private readonly ConcurrentDictionary<Guid, string> salts;

        public SecretKeyStore()
        {
            salts = new ConcurrentDictionary<Guid, string>();
        }

        public void StoreKey(Guid guid, string salt)
        {
            salts.TryAdd(guid, salt);
        }

        public string? RemoveKey(Guid guid)
        {
            salts.Remove(guid, out var salt);
            return salt;
        }
    }
}
