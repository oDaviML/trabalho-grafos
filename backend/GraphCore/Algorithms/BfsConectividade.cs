using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Executa buscas em largura (BFS) para verificar alcançabilidade de ida e volta na malha viária.
/// </summary>
public sealed class BfsConectividade
{
    /// <summary>
    /// Retorna o conjunto de vértices alcançáveis a partir de <paramref name="origemId"/> em complexidade O(V + E).
    /// </summary>
    /// <param name="grafo">Grafo direcionado a ser percorrido.</param>
    /// <param name="origemId">Identificador do vértice inicial da busca.</param>
    /// <returns>Conjunto com os IDs dos vértices alcançáveis.</returns>
    public HashSet<int> CalcularAlcancaveis(IGrafoDirecionado grafo, int origemId)
    {
        ArgumentNullException.ThrowIfNull(grafo);

        var visitados = new HashSet<int>();
        if (!grafo.ContemVertice(origemId))
            return visitados;

        var fila = new Queue<int>();
        visitados.Add(origemId);
        fila.Enqueue(origemId);

        while (fila.Count > 0)
        {
            var atual = fila.Dequeue();
            foreach (var aresta in grafo.ObterVizinhos(atual))
            {
                if (visitados.Add(aresta.To))
                    fila.Enqueue(aresta.To);
            }
        }

        return visitados;
    }

    /// <summary>
    /// Filtra os clientes alcançáveis na ida e na volta (via grafo transposto) cuja demanda cabe no veículo.
    /// </summary>
    /// <param name="grafo">Grafo direcionado original da malha viária.</param>
    /// <param name="transposto">Grafo transposto com as arestas invertidas para checar retorno ao depósito.</param>
    /// <param name="depositoId">Identificador do vértice de depósito.</param>
    /// <param name="capacidadeMaxKg">Capacidade máxima de carga da frota em quilogramas.</param>
    /// <returns>Lista de clientes válidos e relação de clientes não atendidos com o respectivo motivo.</returns>
    public ResultadoConectividade FiltrarClientesViaveis(
        IGrafoDirecionado grafo,
        IGrafoDirecionado transposto,
        int depositoId,
        double capacidadeMaxKg)
    {
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(transposto);

        var resultado = new ResultadoConectividade();
        var alcancaveisIda = CalcularAlcancaveis(grafo, depositoId);
        var alcancaveisVolta = CalcularAlcancaveis(transposto, depositoId);

        foreach (var vertice in grafo.ObterVertices().OrderBy(v => v.Id))
        {
            if (vertice is not Cliente cliente)
                continue;

            if (!alcancaveisIda.Contains(cliente.Id))
            {
                resultado.NaoAtendidos.Add(new ClienteNaoAtendido
                {
                    ClienteId = cliente.Id,
                    Motivo = "Sem caminho de ida"
                });
                continue;
            }

            if (!alcancaveisVolta.Contains(cliente.Id))
            {
                resultado.NaoAtendidos.Add(new ClienteNaoAtendido
                {
                    ClienteId = cliente.Id,
                    Motivo = "Sem caminho de retorno"
                });
                continue;
            }

            if (cliente.DemandKg > capacidadeMaxKg)
            {
                resultado.NaoAtendidos.Add(new ClienteNaoAtendido
                {
                    ClienteId = cliente.Id,
                    Motivo = "Demanda excede capacidade"
                });
                continue;
            }

            resultado.ClientesValidos.Add(cliente.Id);
        }

        return resultado;
    }
}
