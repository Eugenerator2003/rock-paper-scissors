namespace RockPaperScissors.WebApp.DTOs
{
    public record class AskQuestionDto(IEnumerable<MoveDto> Moves, string Question)
    {
    }
}
