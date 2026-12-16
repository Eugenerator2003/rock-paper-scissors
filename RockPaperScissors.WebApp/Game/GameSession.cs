namespace RockPaperScissors.WebApp.Game
{
    public class GameSession
    {
        private readonly Bot bot;
        private readonly GameRules rules;

        public GameSession(Bot bot, GameRules rules)
        {
            this.bot = bot;
            this.rules = rules;
        }

        public GameResult PlayWithBot(PlayerChoice choice)
        {
            var botMove = bot.MakeMove();
            return rules.GetGameResult(choice.Move, botMove);
        }
    }
}
