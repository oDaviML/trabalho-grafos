namespace GraphCore.Models.Roteamento;

public sealed class ResultadoConectividade
{
    public List<int> ClientesValidos { get; set; } = [];
    public List<ClienteNaoAtendido> NaoAtendidos { get; set; } = [];
}
