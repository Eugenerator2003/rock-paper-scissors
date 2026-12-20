using RockPaperScissors.WebApp.Game;

namespace RockPaperScissors.WebApp.Services.Results
{
    public record struct NewSessionResult(Guid Guid, GameSession Session)
    {
    }
}
