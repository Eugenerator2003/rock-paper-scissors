namespace RockPaperScissors.WebApp.Game
{
    public interface IGameSession
    {
        GameResult PlayWithBot(IPlayerChoice choice);
    }
}
