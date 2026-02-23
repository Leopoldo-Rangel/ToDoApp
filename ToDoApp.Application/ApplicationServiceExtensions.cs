using Microsoft.Extensions.DependencyInjection;

namespace ToDoApp.Application
{
    public static class ApplicationServiceExtensions
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            services.Scan(scan => scan
                .FromAssemblies(typeof(ApplicationServiceExtensions).Assembly)
                .AddClasses(classes => classes.Where(t =>
                    t.Name.EndsWith("Handler") || t.Name.EndsWith("Validator")))
                .AsSelf()
                .WithScopedLifetime());

            return services;
        }
    }
}
