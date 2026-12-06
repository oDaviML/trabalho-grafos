namespace GraphCore.Models.Roteamento;

public sealed class ParadaRota
{
    public int NoId { get; set; }
    public double ChegadaMin { get; set; }
    public double SaidaMin { get; set; }
    public double PesoRestanteKg { get; set; }
}
