using Api.Dtos.Datasets;
using GraphCore.Models.Datasets;
using GraphCore.Structures;

namespace Api.Services;

public sealed class DatasetService : IDatasetService
{
    private readonly DatasetLoader _loader = new();
    private readonly string _dataDir;

    public DatasetService(IWebHostEnvironment environment)
    {
        ArgumentNullException.ThrowIfNull(environment);
        _dataDir = ResolverDiretorioDados(environment.ContentRootPath);
    }

    public IReadOnlyList<DatasetResumoDto> Listar()
    {
        if (!Directory.Exists(_dataDir))
            return [];

        return _loader.ListarDatasetsDisponiveis(_dataDir)
            .Select(r => new DatasetResumoDto
            {
                Id = r.Id,
                Name = r.Name,
                Source = r.Source,
                CustomerCount = r.CustomerCount,
                EdgeCount = r.EdgeCount,
                VehicleCapacityKg = r.VehicleCapacityKg
            })
            .ToList();
    }

    public DatasetDetalheDto? ObterPorId(string id)
    {
        var dataset = CarregarEntidadePorId(id);
        if (dataset is null)
            return null;

        return new DatasetDetalheDto
        {
            Id = dataset.Id,
            Name = dataset.Name,
            Source = dataset.Source,
            VehicleCapacityKg = dataset.VehicleCapacityKg,
            Depot = new DepositoDto
            {
                Id = dataset.Depot.Id,
                X = dataset.Depot.X,
                Y = dataset.Depot.Y,
                ReadyTime = dataset.Depot.ReadyTime,
                DueDate = dataset.Depot.DueDate
            },
            Customers = dataset.Customers.Select(c => new ClienteDto
            {
                Id = c.Id,
                X = c.X,
                Y = c.Y,
                DemandKg = c.DemandKg,
                ReadyTime = c.ReadyTime,
                DueDate = c.DueDate,
                ServiceTime = c.ServiceTime,
                Priority = c.Priority
            }).ToList(),
            Edges = dataset.Edges.Select(e => new ArestaViariaDto
            {
                From = e.From,
                To = e.To,
                DistanceKm = e.DistanceKm,
                TravelTimeMinutes = e.TravelTimeMinutes,
                TollCostReais = e.TollCostReais,
                IsOneWay = e.IsOneWay
            }).ToList()
        };
    }

    public DatasetLogistico? CarregarEntidadePorId(string id)
    {
        if (string.IsNullOrWhiteSpace(id) || !Directory.Exists(_dataDir))
            return null;

        if (id.IndexOfAny(['/', '\\']) >= 0 || id.Contains("..", StringComparison.Ordinal))
            return null;

        var caminhoDireto = Path.GetFullPath(Path.Combine(_dataDir, $"{id}.json"));
        var prefixoSeguro = _dataDir.EndsWith(Path.DirectorySeparatorChar)
            ? _dataDir
            : _dataDir + Path.DirectorySeparatorChar;

        if (!caminhoDireto.StartsWith(prefixoSeguro, StringComparison.Ordinal))
            return null;

        if (File.Exists(caminhoDireto))
            return _loader.Carregar(caminhoDireto);

        foreach (var arquivo in Directory.GetFiles(_dataDir, "*.json", SearchOption.TopDirectoryOnly))
        {
            var candidato = _loader.Carregar(arquivo);
            if (string.Equals(candidato.Id, id, StringComparison.OrdinalIgnoreCase))
                return candidato;
        }

        return null;
    }

    private static string ResolverDiretorioDados(string contentRootPath)
    {
        var caminhoRelativo = Path.GetFullPath(Path.Combine(contentRootPath, "..", "data"));
        if (Directory.Exists(caminhoRelativo))
            return caminhoRelativo;

        var caminhoLocal = Path.GetFullPath(Path.Combine(contentRootPath, "data"));
        if (Directory.Exists(caminhoLocal))
            return caminhoLocal;

        return Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "data"));
    }
}
