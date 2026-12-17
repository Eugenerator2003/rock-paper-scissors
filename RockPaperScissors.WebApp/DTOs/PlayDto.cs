namespace RockPaperScissors.WebApp.DTOs
{
    public record class PlayDto(Guid SessionGuid, MoveDto PlayerChoice)
    {
    }
}
