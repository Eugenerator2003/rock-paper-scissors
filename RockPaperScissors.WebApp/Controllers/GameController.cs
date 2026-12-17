using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using RockPaperScissors.WebApp.DTOs;
using RockPaperScissors.WebApp.Game;
using RockPaperScissors.WebApp.Services;

namespace RockPaperScissors.WebApp.Controllers
{
    [ApiController]
    [Route("api/[controller]/[action]")]
    public class GameController : ControllerBase
    {
        private readonly GameSessionStore sessionStore;

        private readonly GameMoveEncryptor moveEncryptor;

        private readonly SecretKeyStore secretKeyStore;

        public GameController(GameSessionStore sessionStore, GameMoveEncryptor moveEncryptor, SecretKeyStore secretKeyStore)
        {
            this.sessionStore = sessionStore;
            this.moveEncryptor = moveEncryptor;
            this.secretKeyStore = secretKeyStore;
        }

        [HttpPost]
        public ActionResult<StartResultDto> Start([FromBody] StartDto dto)
        {
            if (dto is null)
                return BadRequest(new ErrorDto("Empty request parameter."));
            var moves = dto.Moves.Select(m => new Move(m.Id, m.Name)).ToArray();
            if (moves.Length < 3 || moves.Length % 2 != 1)
                return BadRequest(new ErrorDto("Moves count must be greater or equal to 3 and odd."));
            var rules = new GameRules(moves);
            var createResult = sessionStore.CreateNewSession(rules);
            var sessionGuid = createResult.Guid;
            var session = createResult.Session;
            var encryptionResult = moveEncryptor.EncryptMove(session.BotMove);
            secretKeyStore.StoreKey(sessionGuid, encryptionResult.SecretKey);
            return new StartResultDto(sessionGuid, encryptionResult.Hmac);
        }

        [HttpPost]
        public ActionResult<PlayResultDto> Play([FromBody] PlayDto dto) 
        {
            if (dto is null)
                return BadRequest(new ErrorDto("Empty request parameter."));
            var session = sessionStore.GetGameSession(dto.SessionGuid);
            if (session is null)
                return BadRequest(new ErrorDto($"Session {dto.SessionGuid} not found."));
            var choice = new PlayerChoice(new Move(dto.PlayerChoice.Id, dto.PlayerChoice.Name));
            try
            {
                var gameResult = session.PlayWithBot(choice);
                var botMove = session.BotMove;
                var secretKey = secretKeyStore.PopKey(dto.SessionGuid);
                if (secretKey is null)
                    return BadRequest(new ErrorDto($"Secret key for "));
                sessionStore.DeleteSession(dto.SessionGuid);
                return new PlayResultDto(new MoveDto(botMove.Id, botMove.Name), gameResult, secretKey);
            }
            catch (ArgumentException)
            {
                return BadRequest(new ErrorDto($"Move {choice.Move.Name} with id {choice.Move.Id} not found in game rules."));
            }
        }
    }
}
