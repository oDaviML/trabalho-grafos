namespace Api.Dtos.Roteamento.Responses;

public sealed class ClienteNaoAtendidoDto
{
    public int ClienteId { get; set; }
    public string Motivo { get; set; } = string.Empty;
}
