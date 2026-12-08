using Api.Dtos.Roteamento.Requests;
using Api.Services;

namespace Api.Endpoints;

/// <summary>
/// Registra o endpoint REST para otimização de rotas logísticas.
/// </summary>
public static class RotasEndpoints
{
    /// <summary>
    /// Mapeia a rota POST /api/rotas/otimizar.
    /// </summary>
    public static IEndpointRouteBuilder MapRotasEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/rotas/otimizar", (OtimizarRotasRequestDto request, IRotasService rotasService) =>
        {
            var resultado = rotasService.Otimizar(request, out var erroValidacao);

            if (erroValidacao is not null)
                return Results.BadRequest(new { erro = erroValidacao });

            if (resultado is null)
                return Results.NotFound(new { erro = $"Dataset '{request.DatasetId}' não encontrado." });

            return Results.Ok(resultado);
        });

        return app;
    }
}
