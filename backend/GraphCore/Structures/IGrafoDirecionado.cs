using GraphCore.Models.Grafo;

namespace GraphCore.Structures;

public interface IGrafoDirecionado
{
    int QuantidadeVertices { get; }
    int QuantidadeArestas { get; }
    void AdicionarVertice(Vertice vertice);
    void AdicionarAresta(ArestaViaria aresta);
    IReadOnlyList<ArestaViaria> ObterVizinhos(int verticeId);
    Vertice ObterVertice(int verticeId);
    bool ContemVertice(int verticeId);
    IReadOnlyCollection<Vertice> ObterVertices();
    IGrafoDirecionado ConstruirTransposto();
}
