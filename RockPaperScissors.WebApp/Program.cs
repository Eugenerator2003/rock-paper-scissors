using RockPaperScissors.WebApp.Services;

namespace RockPaperScissors.WebApp
{
    public class Program
    {
        public static void Main(string[] args)
        {
            DotNetEnv.Env.Load();
            var builder = WebApplication.CreateBuilder(args);
            builder.Services.AddControllers();
            AddServices(builder.Services);
            var app = builder.Build();
            app.UseDefaultFiles();
            app.UseStaticFiles();
            app.UseHttpsRedirection();
            app.MapControllers();
            app.Run();

        }

        private static IServiceCollection AddServices(IServiceCollection services)
        {
            services.AddSingleton<GameSessionStore>();
            services.AddSingleton<SecretKeyStore>();
            services.AddSingleton<GameMoveEncryptor>();
            services.AddTransient<IAiAssistantService, ZaiAssistantService>((services) =>
            {
                var apiKey = Environment.GetEnvironmentVariable("API_KEY") ?? throw new InvalidOperationException("API_KEY variable not found.");
                return new ZaiAssistantService(apiKey);
            });
            return services;
        }
    }
}
