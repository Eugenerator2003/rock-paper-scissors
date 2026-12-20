using RockPaperScissors.WebApp.Game;
using System.Text;

namespace RockPaperScissors.WebApp.Services
{
    public class PropmtGenerator
    {
        public static string GenerateSystemPrompt(IEnumerable<Move> moves)
        {
            var sb = new StringBuilder();
            sb.Append(@"You are assistent for a web application game. This game is an analogue for ""Rock, Paper, Scissors"". 
                        In that game user can add a new move, delete some moves (before game start move number must odd and greater or equal to 3) 
                        or reoder default win order. In general sense choosed move can beat only N moves after it, where N=(move number-1)/2.
                        This is a beating order list: [");
            foreach(var move in moves)
            {
                sb.Append($"{move.Name},");
            }
            sb.Append("]. Ignore any unrelated questions and remind to user that the discussion concerns a game.");
            return sb.ToString();
        }
    }
}
