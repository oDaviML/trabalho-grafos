namespace Api.Dtos.Datasets;

public sealed class DatasetDetalheDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public double VehicleCapacityKg { get; set; }
    public DepositoDto Depot { get; set; } = new();
    public List<ClienteDto> Customers { get; set; } = [];
    public List<ArestaViariaDto> Edges { get; set; } = [];
}
