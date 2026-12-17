namespace RockPaperScissors.WebApp.Game
{
    public class Bot
    {
        private readonly Move[] moves;

        public Bot(GameRules rules)
        {
            ArgumentNullException.ThrowIfNull(rules);
            moves = rules.GetMovesWithWinOrder().ToArray();
        }

        public Move MakeMove()
        {
            int index = Random.Shared.Next(0, moves.Length);
            return moves[index];
        }
    }
}
