namespace RockPaperScissors.WebApp.Game
{
    public interface IGameRules
    {
        GameResult GetGameResult(IMove left, IMove right);

        IEnumerable<IMove> GetMovesWithWinOrder();
    }
}
