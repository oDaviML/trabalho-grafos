namespace GraphCore.Models.Roteamento;

public sealed class SolucaoInicial
{
    public List<List<int>> RotasPorVeiculo { get; set; } = [];
    public List<ClienteNaoAtendido> NaoAtendidosRestantes { get; set; } = [];
}
