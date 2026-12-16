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
            int leftIndex = GetMoveIndex(left);
            int rightIndex = GetMoveIndex(right);
            return GetGameResultByIndex(leftIndex, rightIndex);
        }

        public IEnumerable<Move> GetMovesWithWinOrder()
        {
            return moves.AsReadOnly();
        }

        private int GetMoveIndex(Move move)
        {
            int index = moves.IndexOf(move);
            if (index == -1)
            {
                throw new ArgumentException($"No such move {move} in game rules.");
            }
            return index;
        }

        private GameResult GetGameResultByIndex(int leftIndex, int rightIndex)
        {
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
    }
}
