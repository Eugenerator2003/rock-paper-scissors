namespace RockPaperScissors.WebApp.Game
{
    public class PlayerChoice
    {
        public Move Move { get; }

        public PlayerChoice(Move move)
        {
            ArgumentNullException.ThrowIfNull(move);
            Move = move;
        }

        public override string ToString()
        {
            return $"Player choice: {Move}";
        }

        public override bool Equals(object? obj)
        {
            if (obj is not PlayerChoice choice) return false;
            return Move.Equals(choice.Move);
        }

        public override int GetHashCode()
        {
            return Move.GetHashCode();
        }
    }
}
