using Api.Services;

namespace Api.Endpoints;

/// <summary>
/// Registra os endpoints REST para listagem e consulta de datasets logísticos.
/// </summary>
public static class DatasetEndpoints
{
    /// <summary>
    /// Mapeia as rotas GET /api/datasets e GET /api/datasets/{id}.
    /// </summary>
    public static IEndpointRouteBuilder MapDatasetEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/datasets", (IDatasetService datasetService) =>
        {
            return Results.Ok(datasetService.Listar());
        });

        app.MapGet("/api/datasets/{id}", (string id, IDatasetService datasetService) =>
        {
            var dataset = datasetService.ObterPorId(id);
            if (dataset is null)
                return Results.NotFound(new { erro = $"Dataset '{id}' não encontrado." });

            return Results.Ok(dataset);
        });

        return app;
    }
}
