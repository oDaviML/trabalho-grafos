namespace Api.Dtos.Roteamento.Responses;

public sealed class ComparativoRefinamentoDto
{
    public MetricasResumoDto Antes2Opt { get; set; } = new();
    public MetricasResumoDto Depois2Opt { get; set; } = new();
    public double EconomiaPercentual { get; set; }
}
