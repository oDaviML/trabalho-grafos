using Api.Dtos.Datasets;
using GraphCore.Models.Datasets;

namespace Api.Services;

public interface IDatasetService
{
    IReadOnlyList<DatasetResumoDto> Listar();

    DatasetDetalheDto? ObterPorId(string id);

    DatasetLogistico? CarregarEntidadePorId(string id);
}
