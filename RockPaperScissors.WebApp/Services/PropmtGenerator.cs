using RockPaperScissors.WebApp.Game;
using System.Text;

namespace RockPaperScissors.WebApp.Services
{
    public class PropmtGenerator
    {
        public static string GenerateSystemPrompt(IEnumerable<Move> moves)
        {
            var sb = new StringBuilder();
            sb.Append(@"You are an assistant for a web application game. This game is an analogue of ""Rock, Paper, Scissors"". 
                In this game, the user can add new moves, delete or rename moves (before the game starts, the number of moves must be odd and greater than or equal to 3), 
                or reorder the win order. In general, a chosen move beats the next N moves after it in the list (wrapping around to the start), ties with itself, and loses to the other N moves, where N = (total moves - 1) / 2.
                This is the current beating order list: [");
            foreach (var move in moves)
            {
                sb.Append($"{move.Name},");
            }
            sb.Append("]. Do not answer unrelated questions; politely remind the user that this chat is only about the game. Answer briefly, specifically, and to the point. " +
                "You don't know the computer's choice, so don't try to guess or reveal it.");
            return sb.ToString();
        }
    }
}
