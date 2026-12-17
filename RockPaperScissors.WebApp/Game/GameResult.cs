using System.Text.Json.Serialization;

namespace RockPaperScissors.WebApp.Game
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum GameResult
    {
        Lose = 0,
        Draw = 1,
        Win = 2,
    }
}
