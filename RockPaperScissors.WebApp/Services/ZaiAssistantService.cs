using RockPaperScissors.WebApp.Services.Results;
using System.Text.Json.Nodes;

namespace RockPaperScissors.WebApp.Services
{
    public class ZaiAssistantService : IAiAssistantService, IDisposable
    {
        private static readonly string ModelName = "glm-4.5-flash";
        private static readonly string ApiUrl = "https://api.z.ai/api/paas/v4/chat/completions";

        private readonly HttpClient httpClient;
        private readonly string apiKey;

        public ZaiAssistantService(string apiKey)
        {
            httpClient = new HttpClient();
            this.apiKey = apiKey;
        }

        public AssistantAnswer AskQuestion(string systemPrompt, string userQuestion)
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, ApiUrl);
            var content = new
            {
                model = ModelName,
                thinking = new { type = "disabled" },
                temperature = 0.3,
                max_tokens = 200,
                messages = new[] {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = userQuestion }
                }
            };
            request.Headers.Add("Authorization", $"Bearer {apiKey}");
            request.Content = JsonContent.Create(content);
            var response = httpClient.Send(request);
            if (response.IsSuccessStatusCode)
            {
                var jsonNode = JsonNode.Parse(response.Content.ReadAsStream());
                var choices = jsonNode?["choices"];
                var message = choices?[0]?["message"];
                var ans = message?["content"]?.GetValue<string>();
                var answer = jsonNode?["choices"]?[0]?["message"]?["content"]?.GetValue<string>();
                if (answer is not null)
                {
                    return new AssistantAnswer(IsSuccess: true, answer);
                }
                else
                {
                    return new AssistantAnswer(IsSuccess: false, "Empty assistant answer.");
                }
            }
            else
            {
                return new AssistantAnswer(IsSuccess: false, "Error during chat with assistant. Try again later.");
            }
            ;
        }

        public void Dispose()
        {
            httpClient.Dispose();
            GC.SuppressFinalize(this);
        }
    }
}
