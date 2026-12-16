namespace RockPaperScissors.WebApp.Game
{
    public class GameSession
    {
        public readonly Move BotMove;

        private readonly Bot bot;

        private readonly GameRules rules;

        public GameSession(GameRules rules)
        {
            this.rules = rules;
            bot = new Bot(rules);
            BotMove = bot.MakeMove();
        }

        public GameResult PlayWithBot(PlayerChoice choice)
        {
            return rules.GetGameResult(choice.Move, BotMove);
        }
    }
}
