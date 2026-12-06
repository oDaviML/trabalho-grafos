namespace GraphCore.Models.Roteamento;

public sealed class ResultadoValidacaoRota
{
    public bool EhValida { get; set; }
    public string? MotivoInviabilidade { get; set; }
    public double CargaTotalKg { get; set; }
    public double DistanciaTotalKm { get; set; }
    public double TempoTotalMin { get; set; }
    public List<ParadaRota> Paradas { get; set; } = [];
}
