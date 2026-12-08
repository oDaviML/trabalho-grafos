using GraphCore.Enums;
using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Implementa o algoritmo de Dijkstra parametrizado por critério de otimização
/// utilizando PriorityQueue<int, double> nativa do .NET, com complexidade O(V * (V + E) log V)
/// para construção completa da matriz de caminhos mínimos.
/// </summary>
public sealed class DijkstraMatriz
{
    private static double CalcularPesoAresta(ArestaViaria a, CriterioOtimizacao c, FrotaConfig f)
    {
        return c switch
        {
            CriterioOtimizacao.Distancia => a.DistanceKm,
            CriterioOtimizacao.Tempo => a.TravelTimeMinutes,
            CriterioOtimizacao.CustoOperacional =>
                (a.DistanceKm * f.ConsumoVazioLitrosPorKm * f.PrecoCombustivelReais)
                + ((a.TravelTimeMinutes / 60.0) * f.CustoHoraMotoristaReais)
                + a.TollCostReais,
            _ => throw new ArgumentOutOfRangeException(nameof(c), c, "Critério de otimização inválido.")
        };
    }

    /// <summary>
    /// Executa Dijkstra a partir de um vértice de origem para todos os vértices alcançáveis do grafo.
    /// </summary>
    public ResultadoDijkstraOrigem Executar(
        IGrafoDirecionado grafo,
        int origemId,
        CriterioOtimizacao criterio,
        FrotaConfig frota)
    {
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(frota);

        if (!grafo.ContemVertice(origemId))
        {
            throw new KeyNotFoundException($"Vértice de origem {origemId} não encontrado no grafo.");
        }

        var resultado = new ResultadoDijkstraOrigem { OrigemId = origemId };

        foreach (var vertice in grafo.ObterVertices())
        {
            resultado.Custos[vertice.Id] = double.PositiveInfinity;
            resultado.Predecessores[vertice.Id] = null;
            resultado.DistanciasKm[vertice.Id] = double.PositiveInfinity;
            resultado.TemposMin[vertice.Id] = double.PositiveInfinity;
            resultado.PedagiosReais[vertice.Id] = double.PositiveInfinity;
        }

        resultado.Custos[origemId] = 0.0;
        resultado.DistanciasKm[origemId] = 0.0;
        resultado.TemposMin[origemId] = 0.0;
        resultado.PedagiosReais[origemId] = 0.0;

        var filaPrioridade = new PriorityQueue<int, double>();
        filaPrioridade.Enqueue(origemId, 0.0);

        while (filaPrioridade.Count > 0)
        {
            filaPrioridade.TryDequeue(out int atualId, out double custoAtual);

            if (custoAtual > resultado.Custos[atualId])
            {
                continue;
            }

            foreach (var aresta in grafo.ObterVizinhos(atualId))
            {
                double pesoAresta = CalcularPesoAresta(aresta, criterio, frota);
                if (pesoAresta < 0)
                {
                    throw new InvalidOperationException(
                        $"O algoritmo de Dijkstra não suporta pesos negativos (aresta {aresta.From} -> {aresta.To}).");
                }

                double novoCusto = custoAtual + pesoAresta;
                int vizinhoId = aresta.To;

                if (novoCusto < resultado.Custos[vizinhoId])
                {
                    resultado.Custos[vizinhoId] = novoCusto;
                    resultado.Predecessores[vizinhoId] = atualId;
                    resultado.DistanciasKm[vizinhoId] = resultado.DistanciasKm[atualId] + aresta.DistanceKm;
                    resultado.TemposMin[vizinhoId] = resultado.TemposMin[atualId] + aresta.TravelTimeMinutes;
                    resultado.PedagiosReais[vizinhoId] = resultado.PedagiosReais[atualId] + aresta.TollCostReais;

                    filaPrioridade.Enqueue(vizinhoId, novoCusto);
                }
            }
        }

        return resultado;
    }

    /// <summary>
    /// Constrói a matriz de caminhos mínimos entre todos os pares de nós relevantes (depósito + clientes válidos).
    /// </summary>
    public MatrizCaminhos ConstruirMatriz(
        IGrafoDirecionado grafo,
        IReadOnlyList<int> nosRelevantes,
        CriterioOtimizacao criterio,
        FrotaConfig frota)
    {
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(nosRelevantes);
        ArgumentNullException.ThrowIfNull(frota);

        var matriz = new MatrizCaminhos();

        foreach (int origemId in nosRelevantes)
        {
            var dijkstraOrigem = Executar(grafo, origemId, criterio, frota);

            foreach (int destinoId in nosRelevantes)
            {
                var par = (origemId, destinoId);

                if (origemId == destinoId)
                {
                    matriz.DistanciasKm[par] = 0.0;
                    matriz.TemposMin[par] = 0.0;
                    matriz.PedagiosReais[par] = 0.0;
                    matriz.CaminhosIntermediarios[par] = [origemId];
                    continue;
                }

                double custoFinal = dijkstraOrigem.Custos.GetValueOrDefault(destinoId, double.PositiveInfinity);

                if (double.IsPositiveInfinity(custoFinal))
                {
                    matriz.DistanciasKm[par] = double.PositiveInfinity;
                    matriz.TemposMin[par] = double.PositiveInfinity;
                    matriz.PedagiosReais[par] = double.PositiveInfinity;
                    matriz.CaminhosIntermediarios[par] = [];
                }
                else
                {
                    matriz.DistanciasKm[par] = dijkstraOrigem.DistanciasKm[destinoId];
                    matriz.TemposMin[par] = dijkstraOrigem.TemposMin[destinoId];
                    matriz.PedagiosReais[par] = dijkstraOrigem.PedagiosReais[destinoId];
                    matriz.CaminhosIntermediarios[par] = ReconstruirCaminho(
                        dijkstraOrigem.Predecessores,
                        origemId,
                        destinoId);
                }
            }
        }

        return matriz;
    }

    private static List<int> ReconstruirCaminho(
        Dictionary<int, int?> predecessores,
        int origemId,
        int destinoId)
    {
        var caminho = new List<int>();
        int? atual = destinoId;

        while (atual.HasValue)
        {
            caminho.Add(atual.Value);
            if (atual.Value == origemId)
            {
                break;
            }

            atual = predecessores.GetValueOrDefault(atual.Value);
        }

        caminho.Reverse();

        return caminho.Count > 0 && caminho[0] == origemId
            ? caminho
            : [];
    }
}