namespace RockPaperScissors.WebApp.Game
{
    public class GameRules
    {
        private readonly List<Move> moves;

        public GameRules(IEnumerable<Move> orderedMoves)
        {
            ArgumentNullException.ThrowIfNull(orderedMoves);
            var movesList = orderedMoves.ToList();
            if (movesList.Count < 3 || movesList.Count % 2 != 1)
            {
                throw new ArgumentException("Moves count must be greater or equal to 3 and odd.");
            }
            moves = movesList;
        }

        public GameResult GetGameResult(Move move, Move otherMove)
        {
            int leftIndex = GetMoveIndex(move);
            int rightIndex = GetMoveIndex(otherMove);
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

        private GameResult GetGameResultByIndex(int index, int otherIndex)
        {
            GameResult result = GameResult.Draw;
            if (index != otherIndex)
            {
                int beatingRange = (moves.Count - 1) / 2;
                if (index < otherIndex)
                {
                    if (otherIndex <= index + beatingRange)
                    {
                        result = GameResult.Win;
                    }
                    else
                    {
                        result = GameResult.Lose;
                    }
                }
                else
                {
                    beatingRange = beatingRange - moves.Count + index + 1;
                    if (otherIndex < beatingRange)
                    {
                        result = GameResult.Win;
                    }
                    else
                    {
                        result = GameResult.Lose;
                    }
                }
            }
            return result;
        }
    }
}
