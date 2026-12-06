namespace GraphCore.Models.Roteamento;

public sealed class ResultadoOtimizacao
{
    public string CriterioUtilizado { get; set; } = string.Empty;
    public double TempoExecucaoMs { get; set; }
    public ComparativoRefinamento Comparativo { get; set; } = new();
    public List<RotaVeiculo> Rotas { get; set; } = [];
    public List<ClienteNaoAtendido> NaoAtendidos { get; set; } = [];
}
