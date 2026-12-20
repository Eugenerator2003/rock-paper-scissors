using RockPaperScissors.WebApp.Services.Results;

namespace RockPaperScissors.WebApp.Services
{
    public interface IAiAssistantService
    {
        AssistantAnswer AskQuestion(string systemPrompt, string userQuestion);
    }
}
