using Api.Services;

namespace Api.Endpoints;

/// <summary>
/// Registra o endpoint de verificação de saúde da API.
/// </summary>
public static class HealthEndpoints
{
    /// <summary>
    /// Mapeia a rota GET /api/health.
    /// </summary>
    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/health", (IHealthService healthService) =>
        {
            return Results.Ok(healthService.CheckHealth());
        });

        return app;
    }
}
