namespace GraphCore.Models.Roteamento;

public sealed class MetricasRota
{
    public double CargaInicialKg { get; set; }
    public double DistanciaKm { get; set; }
    public double TempoTotalMin { get; set; }
    public double CombustivelLitros { get; set; }
    public double CustoTotalReais { get; set; }
    public List<ParadaRota> Paradas { get; set; } = [];
}
