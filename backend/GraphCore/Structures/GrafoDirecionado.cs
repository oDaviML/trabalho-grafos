using GraphCore.Models.Grafo;

namespace GraphCore.Structures;

/// <summary>
/// Representa um grafo direcionado ponderado utilizando lista de adjacência.
/// Complexidade de espaço: O(V + E). Inserção de vértice e aresta: O(1) amortizado.
/// </summary>
public sealed class GrafoDirecionado : IGrafoDirecionado
{
    private readonly Dictionary<int, Vertice> _vertices = new();
    private readonly Dictionary<int, List<ArestaViaria>> _adjacencia = new();
    private int _quantidadeArestas;

    public int QuantidadeVertices => _vertices.Count;

    public int QuantidadeArestas => _quantidadeArestas;

    public void AdicionarVertice(Vertice vertice)
    {
        ArgumentNullException.ThrowIfNull(vertice);

        if (!_vertices.TryAdd(vertice.Id, vertice))
        {
            throw new ArgumentException($"Já existe um vértice cadastrado com o ID {vertice.Id}.", nameof(vertice));
        }

        _adjacencia[vertice.Id] = [];
    }

    public void AdicionarAresta(ArestaViaria aresta)
    {
        ArgumentNullException.ThrowIfNull(aresta);

        if (!_vertices.ContainsKey(aresta.From))
        {
            throw new KeyNotFoundException($"Vértice de origem {aresta.From} não encontrado no grafo.");
        }

        if (!_vertices.ContainsKey(aresta.To))
        {
            throw new KeyNotFoundException($"Vértice de destino {aresta.To} não encontrado no grafo.");
        }

        _adjacencia[aresta.From].Add(aresta);
        _quantidadeArestas++;
    }

    public IReadOnlyList<ArestaViaria> ObterVizinhos(int verticeId)
    {
        if (!_adjacencia.TryGetValue(verticeId, out var vizinhos))
        {
            throw new KeyNotFoundException($"Vértice {verticeId} não encontrado no grafo.");
        }

        return vizinhos.AsReadOnly();
    }

    public Vertice ObterVertice(int verticeId)
    {
        if (!_vertices.TryGetValue(verticeId, out var vertice))
        {
            throw new KeyNotFoundException($"Vértice {verticeId} não encontrado no grafo.");
        }

        return vertice;
    }

    public bool ContemVertice(int verticeId) => _vertices.ContainsKey(verticeId);

    public IReadOnlyCollection<Vertice> ObterVertices() => _vertices.Values;

    public IGrafoDirecionado ConstruirTransposto()
    {
        var transposto = new GrafoDirecionado();

        foreach (var vertice in _vertices.Values)
        {
            transposto.AdicionarVertice(vertice);
        }

        foreach (var listaArestas in _adjacencia.Values)
        {
            foreach (var aresta in listaArestas)
            {
                transposto.AdicionarAresta(new ArestaViaria
                {
                    From = aresta.To,
                    To = aresta.From,
                    DistanceKm = aresta.DistanceKm,
                    TravelTimeMinutes = aresta.TravelTimeMinutes,
                    TollCostReais = aresta.TollCostReais,
                    IsOneWay = aresta.IsOneWay
                });
            }
        }

        return transposto;
    }
}
