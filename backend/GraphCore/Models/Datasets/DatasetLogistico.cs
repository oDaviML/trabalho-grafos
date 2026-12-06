using GraphCore.Models.Grafo;

namespace GraphCore.Models.Datasets;

public sealed class DatasetLogistico
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public double VehicleCapacityKg { get; set; }
    public Deposito Depot { get; set; } = new();
    public List<Cliente> Customers { get; set; } = [];
    public List<ArestaViaria> Edges { get; set; } = [];
}
