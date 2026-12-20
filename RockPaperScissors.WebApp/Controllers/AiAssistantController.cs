using Microsoft.AspNetCore.Mvc;
using RockPaperScissors.WebApp.DTOs;
using RockPaperScissors.WebApp.Game;
using RockPaperScissors.WebApp.Services;

namespace RockPaperScissors.WebApp.Controllers
{
    [ApiController]
    [Route("api/[controller]/[action]")]
    public class AiAssistantController : ControllerBase
    {
        private readonly IAiAssistantService assistantService;

        public AiAssistantController(IAiAssistantService assistantService)
        {
            this.assistantService = assistantService;
        }

        [HttpPost]
        public ActionResult<AskQuestionResultDto> AskQuestion(AskQuestionDto dto)
        {
            if (dto is null)
                return BadRequest(new ErrorDto("Empty request parameter."));
            var moves = dto.Moves.Select(m => new Move(m.Id, m.Name)).ToArray();
            if (moves.Length < 3 || moves.Length % 2 != 1)
                return BadRequest(new ErrorDto("Moves count must be greater or equal to 3 and odd."));
            var systemPrompt = PropmtGenerator.GenerateSystemPrompt(moves);
            var answer = assistantService.AskQuestion(systemPrompt, dto.Question);
            if (answer.IsSuccess)
            {
                return new AskQuestionResultDto(answer.Message);
            }
            else
            {
                return BadRequest(new ErrorDto(answer.Message));
            }
        }
    }
}
