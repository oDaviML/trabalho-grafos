namespace GraphCore.Models.Roteamento;

public sealed class ComparativoRefinamento
{
    public MetricasResumo Antes2Opt { get; set; } = new();
    public MetricasResumo Depois2Opt { get; set; } = new();
    public double EconomiaPercentual { get; set; }
}
