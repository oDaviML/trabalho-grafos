namespace Api.Dtos.Roteamento.Requests;

public sealed class OtimizarRotasRequestDto
{
    public string DatasetId { get; set; } = string.Empty;
    public string CriterioOtimizacao { get; set; } = string.Empty;
    public double PesoPrioridade { get; set; }
    public FrotaConfigDto Frota { get; set; } = new();
}
