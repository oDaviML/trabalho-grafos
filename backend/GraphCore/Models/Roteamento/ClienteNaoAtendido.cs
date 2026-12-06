namespace GraphCore.Models.Roteamento;

public sealed class ClienteNaoAtendido
{
    public int ClienteId { get; set; }
    public string Motivo { get; set; } = string.Empty;
}
