namespace GraphCore.Models.Roteamento;

/// <summary>
/// Resultado da execução do algoritmo de Dijkstra a partir de um único vértice de origem.
/// </summary>
public sealed class ResultadoDijkstraOrigem
{
    public int OrigemId { get; set; }
    public Dictionary<int, double> Custos { get; set; } = [];
    public Dictionary<int, int?> Predecessores { get; set; } = [];
    public Dictionary<int, double> DistanciasKm { get; set; } = [];
    public Dictionary<int, double> TemposMin { get; set; } = [];
    public Dictionary<int, double> PedagiosReais { get; set; } = [];
}