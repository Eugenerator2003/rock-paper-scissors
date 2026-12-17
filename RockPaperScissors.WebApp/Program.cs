using RockPaperScissors.WebApp.Services;

namespace RockPaperScissors.WebApp
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);
            builder.Services.AddControllers();
            AddServices(builder.Services);
            var app = builder.Build();
            app.UseDefaultFiles();
            app.UseStaticFiles();
            app.MapControllers();
            app.Run();
        }

        private static IServiceCollection AddServices(IServiceCollection services)
        {
            services.AddSingleton<GameSessionStore>();
            services.AddSingleton<SecretKeyStore>();
            services.AddSingleton<GameMoveEncryptor>();
            return services;
        }
    }
}
