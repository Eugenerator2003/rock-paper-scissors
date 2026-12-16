using RockPaperScissors.WebApp.Game;

namespace RockPaperScissors.WebApp.Services
{
    public record struct NewSessionResult(Guid Guid, GameSession Session)
    {
    }
}
