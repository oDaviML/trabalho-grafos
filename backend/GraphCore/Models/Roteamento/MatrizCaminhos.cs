using GraphCore.Algorithms;

namespace GraphCore.Models.Roteamento;

/// <summary>
/// Matriz esparsa de caminhos mínimos entre os nós relevantes (depósito e clientes válidos),
/// armazenando métricas acumuladas e a sequência de vértices intermediários na malha viária.
/// </summary>
public sealed class MatrizCaminhos : IMatrizCaminhos
{
    public Dictionary<(int, int), double> DistanciasKm { get; } = [];
    public Dictionary<(int, int), double> TemposMin { get; } = [];
    public Dictionary<(int, int), double> PedagiosReais { get; } = [];
    public Dictionary<(int, int), List<int>> CaminhosIntermediarios { get; } = [];

    public bool ExisteCaminho(int origemId, int destinoId)
    {
        if (origemId == destinoId)
            return true;

        return DistanciasKm.TryGetValue((origemId, destinoId), out var dist)
               && !double.IsPositiveInfinity(dist);
    }

    public double ObterDistanciaKm(int origemId, int destinoId)
    {
        if (origemId == destinoId)
            return 0.0;

        return DistanciasKm.TryGetValue((origemId, destinoId), out var dist)
            ? dist
            : double.PositiveInfinity;
    }

    public double ObterTempoMin(int origemId, int destinoId)
    {
        if (origemId == destinoId)
            return 0.0;

        return TemposMin.TryGetValue((origemId, destinoId), out var tempo)
            ? tempo
            : double.PositiveInfinity;
    }

    public double ObterPedagioReais(int origemId, int destinoId)
    {
        if (origemId == destinoId)
            return 0.0;

        return PedagiosReais.TryGetValue((origemId, destinoId), out var pedagio)
            ? pedagio
            : double.PositiveInfinity;
    }

    public IReadOnlyList<int> ObterCaminho(int origemId, int destinoId)
    {
        if (origemId == destinoId)
            return [origemId];

        return CaminhosIntermediarios.TryGetValue((origemId, destinoId), out var caminho)
            ? caminho.AsReadOnly()
            : Array.Empty<int>();
    }
}