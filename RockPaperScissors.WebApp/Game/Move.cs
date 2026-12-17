namespace RockPaperScissors.WebApp.Game
{
    public class Move
    {
        public int Id { get; }

        public string? Name { get; }

        public Move(int id, string? name)
        {
            Id = id;
            Name = name;
        }

        public override string ToString()
        {
            var str = $"Move: id = {Id}";
            if (Name is not null)
                str += $",name = {Name}";
            return str;
        }

        public override bool Equals(object? obj)
        {
            if (obj is not Move move) return false;
            return Id == move.Id && Name == move.Name;
        }

        public override int GetHashCode()
        {
            return HashCode.Combine(Id);
        }
    }
}
