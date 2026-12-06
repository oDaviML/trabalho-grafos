namespace Api.Dtos.Roteamento.Responses;

public sealed class OtimizarRotasResponseDto
{
    public string CriterioUtilizado { get; set; } = string.Empty;
    public double TempoExecucaoMs { get; set; }
    public ComparativoRefinamentoDto Comparativo { get; set; } = new();
    public List<RotaVeiculoDto> Rotas { get; set; } = [];
    public List<ClienteNaoAtendidoDto> NaoAtendidos { get; set; } = [];
}
