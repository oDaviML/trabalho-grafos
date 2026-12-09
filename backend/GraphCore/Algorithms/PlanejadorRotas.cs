using System.Diagnostics;
using GraphCore.Enums;
using GraphCore.Models.Datasets;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Orquestra o pipeline completo de roteamento em grafos: BFS, Dijkstra, Vizinho Mais Próximo e Busca Local 2-Opt.
/// </summary>
public sealed class PlanejadorRotas
{
    private readonly DatasetLoader _loader = new();
    private readonly BfsConectividade _bfs = new();
    private readonly DijkstraMatriz _dijkstra = new();
    private readonly ValidadorRota _validador;
    private readonly VizinhoMaisProximo _vizinhoMaisProximo;
    private readonly CalculadoraCustoRota _calculadora;
    private readonly BuscaLocalRefinamento _buscaLocal;

    /// <summary>
    /// Inicializa uma nova instância de <see cref="PlanejadorRotas"/>.
    /// </summary>
    public PlanejadorRotas()
    {
        _validador = new ValidadorRota();
        _vizinhoMaisProximo = new VizinhoMaisProximo(_validador);
        _calculadora = new CalculadoraCustoRota(_validador);
        _buscaLocal = new BuscaLocalRefinamento(_validador, _calculadora);
    }

    /// <summary>
    /// Executa o planejamento completo de rotas para o cenário informado e retorna o comparativo antes e depois do 2-Opt.
    /// </summary>
    public ResultadoOtimizacao Executar(
        DatasetLogistico dataset,
        CriterioOtimizacao criterio,
        FrotaConfig frota,
        double pesoPrioridade)
    {
        ArgumentNullException.ThrowIfNull(dataset);
        ArgumentNullException.ThrowIfNull(frota);

        var stopwatch = Stopwatch.StartNew();

        var grafo = _loader.ConstruirGrafo(dataset);
        var transposto = grafo.ConstruirTransposto();

        var conectividade = _bfs.FiltrarClientesViaveis(grafo, transposto, dataset.Depot.Id, frota.CapacidadeMaximaKg);
        var nosRelevantes = new List<int>(1 + conectividade.ClientesValidos.Count) { dataset.Depot.Id };
        nosRelevantes.AddRange(conectividade.ClientesValidos);

        var matriz = _dijkstra.ConstruirMatriz(grafo, nosRelevantes, criterio, frota);
        var solucaoInicial = _vizinhoMaisProximo.ConstruirSolucao(
            grafo,
            conectividade.ClientesValidos,
            matriz,
            frota,
            criterio,
            pesoPrioridade);

        var metricasAntes = ConsolidarMetricas(solucaoInicial.RotasPorVeiculo, grafo, matriz, frota, pesoPrioridade);

        var rotasRefinadas = _buscaLocal.Aplicar2Opt(
            solucaoInicial.RotasPorVeiculo,
            grafo,
            matriz,
            frota,
            criterio,
            pesoPrioridade);

        var rotas = MontarRotas(rotasRefinadas, grafo, matriz, frota, pesoPrioridade);
        var metricasDepois = ConsolidarMetricas(rotasRefinadas, grafo, matriz, frota, pesoPrioridade);
        var economiaPercentual = CalcularEconomiaPercentual(metricasAntes, metricasDepois, criterio);
        var naoAtendidos = CombinarNaoAtendidos(conectividade.NaoAtendidos, solucaoInicial.NaoAtendidosRestantes);

        stopwatch.Stop();

        return new ResultadoOtimizacao
        {
            CriterioUtilizado = criterio.ToString(),
            TempoExecucaoMs = Math.Round(stopwatch.Elapsed.TotalMilliseconds, 3),
            Comparativo = new ComparativoRefinamento
            {
                Antes2Opt = metricasAntes,
                Depois2Opt = metricasDepois,
                EconomiaPercentual = economiaPercentual
            },
            Rotas = rotas,
            NaoAtendidos = naoAtendidos
        };
    }

    private MetricasResumo ConsolidarMetricas(
        IReadOnlyList<List<int>> sequencias,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        double pesoPrioridade)
    {
        var distancia = 0.0;
        var tempo = 0.0;
        var combustivel = 0.0;
        var custo = 0.0;

        foreach (var sequencia in sequencias)
        {
            var metricas = _calculadora.Calcular(sequencia, grafo, matriz, frota, pesoPrioridade);
            distancia += metricas.DistanciaKm;
            tempo += metricas.TempoTotalMin;
            combustivel += metricas.CombustivelLitros;
            custo += metricas.CustoTotalReais;
        }

        return new MetricasResumo
        {
            DistanciaKm = Math.Round(distancia, 2),
            TempoTotalMin = Math.Round(tempo, 2),
            CombustivelLitros = Math.Round(combustivel, 2),
            CustoTotalReais = Math.Round(custo, 2)
        };
    }

    private List<RotaVeiculo> MontarRotas(
        IReadOnlyList<List<int>> rotasRefinadas,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        double pesoPrioridade)
    {
        var rotas = new List<RotaVeiculo>(rotasRefinadas.Count);

        for (var i = 0; i < rotasRefinadas.Count; i++)
        {
            var sequencia = rotasRefinadas[i];
            var metricas = _calculadora.Calcular(sequencia, grafo, matriz, frota, pesoPrioridade);
            var caminhoCompleto = ReconstruirCaminhoCompleto(sequencia, matriz);

            rotas.Add(new RotaVeiculo
            {
                VeiculoId = i + 1,
                CargaInicialKg = Math.Round(metricas.CargaInicialKg, 2),
                DistanciaKm = Math.Round(metricas.DistanciaKm, 2),
                TempoTotalMin = Math.Round(metricas.TempoTotalMin, 2),
                CombustivelLitros = Math.Round(metricas.CombustivelLitros, 2),
                CustoTotalReais = Math.Round(metricas.CustoTotalReais, 2),
                Paradas = metricas.Paradas,
                CaminhoCompletoNos = caminhoCompleto
            });
        }

        return rotas;
    }

    private static List<int> ReconstruirCaminhoCompleto(IReadOnlyList<int> sequencia, IMatrizCaminhos matriz)
    {
        var caminhoCompleto = new List<int>();

        for (var i = 1; i < sequencia.Count; i++)
        {
            var trecho = matriz.ObterCaminho(sequencia[i - 1], sequencia[i]);
            var inicio = i == 1 ? 0 : 1;
            for (var j = inicio; j < trecho.Count; j++)
            {
                caminhoCompleto.Add(trecho[j]);
            }
        }

        return caminhoCompleto;
    }

    private static double CalcularEconomiaPercentual(
        MetricasResumo antes,
        MetricasResumo depois,
        CriterioOtimizacao criterio)
    {
        var (valorAntes, valorDepois) = criterio switch
        {
            CriterioOtimizacao.Distancia => (antes.DistanciaKm, depois.DistanciaKm),
            CriterioOtimizacao.Tempo => (antes.TempoTotalMin, depois.TempoTotalMin),
            CriterioOtimizacao.CustoOperacional => (antes.CustoTotalReais, depois.CustoTotalReais),
            _ => (antes.CustoTotalReais, depois.CustoTotalReais)
        };

        if (valorAntes <= 0.0)
        {
            return 0.0;
        }

        var economia = ((valorAntes - valorDepois) / valorAntes) * 100.0;
        return Math.Round(Math.Max(0.0, economia), 2);
    }

    private static List<ClienteNaoAtendido> CombinarNaoAtendidos(
        IReadOnlyList<ClienteNaoAtendido> daBfs,
        IReadOnlyList<ClienteNaoAtendido> daHeuristica)
    {
        return daBfs.Concat(daHeuristica)
            .OrderBy(n => n.ClienteId)
            .ToList();
    }
}
