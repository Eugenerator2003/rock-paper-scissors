using RockPaperScissors.WebApp.Game;

namespace RockPaperScissors.WebApp.DTOs
{
    public record class PlayResultDto(MoveDto BotMove, GameResult GameResult, string secretKey)
    {
    }
}
