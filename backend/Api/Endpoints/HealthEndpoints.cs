using Api.Services;

namespace Api.Endpoints;

public static class HealthEndpoints
{
    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/health", (IHealthService healthService) =>
        {
            return Results.Ok(healthService.CheckHealth());
        });

        return app;
    }
}
