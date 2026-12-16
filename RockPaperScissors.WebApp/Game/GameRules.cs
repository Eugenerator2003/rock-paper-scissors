using System.Collections;

namespace RockPaperScissors.WebApp.Game
{
    public class GameRules
    {
        private readonly List<Move> moves;

        public GameRules(Move[] orderedMoves)
        {
            moves = new List<Move>(orderedMoves);
        }

        public GameResult GetGameResult(Move left, Move right)
        {
            int leftIndex = moves.IndexOf(left);
            int rightIndex = moves.IndexOf(right);
            GameResult result;
            if (leftIndex - rightIndex == 1 || leftIndex + 1 == moves.Count && rightIndex == 0)
            {
                result = GameResult.Win;
            }
            else if (rightIndex - leftIndex == 1 || rightIndex + 1 == moves.Count && leftIndex == 0)
            {
                result = GameResult.Lose;
            }
            else
            {
                result = GameResult.Draw;
            }
            return result;
        }

        public IEnumerable<Move> GetMovesWithWinOrder()
        {
            return moves.AsReadOnly();
        }
    }
}
