namespace GraphCore.Models.Datasets;

public sealed class DatasetResumo
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public int CustomerCount { get; set; }
    public int EdgeCount { get; set; }
    public double VehicleCapacityKg { get; set; }
}
