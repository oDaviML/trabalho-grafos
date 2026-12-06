using GraphCore.Models;

namespace GraphCore.Structures;

public interface IDatasetLoader
{
    IReadOnlyList<DatasetResumo> ListarDatasetsDisponiveis(string dataDir);
    DatasetLogistico Carregar(string jsonPath);
    IGrafoDirecionado ConstruirGrafo(DatasetLogistico dataset);
}
