using System.Text.Json;
using GraphCore.Models.Datasets;

namespace GraphCore.Structures;

/// <summary>
/// Carrega datasets logísticos em formato JSON e constrói instâncias de <see cref="GrafoDirecionado"/>.
/// </summary>
public sealed class DatasetLoader
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public List<DatasetResumo> ListarDatasetsDisponiveis(string dataDir)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(dataDir);

        if (!Directory.Exists(dataDir))
        {
            throw new DirectoryNotFoundException($"Diretório de datasets não encontrado: '{dataDir}'.");
        }

        var resumos = new List<DatasetResumo>();
        var arquivos = Directory.GetFiles(dataDir, "*.json", SearchOption.TopDirectoryOnly)
            .OrderBy(Path.GetFileName, StringComparer.OrdinalIgnoreCase);

        foreach (var arquivo in arquivos)
        {
            var dataset = Carregar(arquivo);
            resumos.Add(new DatasetResumo
            {
                Id = dataset.Id,
                Name = dataset.Name,
                Source = dataset.Source,
                CustomerCount = dataset.Customers.Count,
                EdgeCount = dataset.Edges.Count,
                VehicleCapacityKg = dataset.VehicleCapacityKg
            });
        }

        return resumos;
    }

    public DatasetLogistico Carregar(string jsonPath)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(jsonPath);

        if (!File.Exists(jsonPath))
        {
            throw new FileNotFoundException($"Arquivo de dataset não encontrado: '{jsonPath}'.", jsonPath);
        }

        using var stream = File.OpenRead(jsonPath);
        var dataset = JsonSerializer.Deserialize<DatasetLogistico>(stream, JsonOptions);

        return dataset ?? throw new InvalidDataException($"Falha ao desserializar o dataset '{jsonPath}'.");
    }

    public GrafoDirecionado ConstruirGrafo(DatasetLogistico dataset)
    {
        ArgumentNullException.ThrowIfNull(dataset);

        var grafo = new GrafoDirecionado();
        grafo.AdicionarVertice(dataset.Depot);

        foreach (var cliente in dataset.Customers)
        {
            grafo.AdicionarVertice(cliente);
        }

        foreach (var aresta in dataset.Edges)
        {
            grafo.AdicionarAresta(aresta);
        }

        return grafo;
    }
}
