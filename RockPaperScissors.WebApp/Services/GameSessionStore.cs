using RockPaperScissors.WebApp.Game;
using RockPaperScissors.WebApp.Services.Results;
using System.Collections.Concurrent;

namespace RockPaperScissors.WebApp.Services
{
    public class GameSessionStore
    {
        private readonly ConcurrentDictionary<Guid, GameSession> sessions;

        public GameSessionStore()
        {
            sessions = new ConcurrentDictionary<Guid, GameSession>();
        }

        public NewSessionResult CreateNewSession(GameRules rules)
        {
            var guid = Guid.NewGuid();
            var session = new GameSession(rules);
            sessions.TryAdd(guid, session);
            return new NewSessionResult(guid, session);
        }

        public GameSession? GetGameSession(Guid guid)
        {
            sessions.TryGetValue(guid, out var session);
            return session;
        }

        public void DeleteSession(Guid guid)
        {
            sessions.TryRemove(guid, out _);
        }
    }
}
