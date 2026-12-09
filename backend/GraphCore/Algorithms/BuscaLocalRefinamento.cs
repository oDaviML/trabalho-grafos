using GraphCore.Enums;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Aplica busca local intra-rota via 2-Opt respeitando todas as restrições operacionais do CVRPTW.
/// </summary>
public sealed class BuscaLocalRefinamento
{
    private const int MaxIteracoesPorRota = 200;
    private readonly ValidadorRota _validador;
    private readonly CalculadoraCustoRota _calculadora;

    /// <summary>
    /// Inicializa uma nova instância de <see cref="BuscaLocalRefinamento"/>.
    /// </summary>
    public BuscaLocalRefinamento()
        : this(new ValidadorRota(), new CalculadoraCustoRota())
    {
    }

    /// <summary>
    /// Inicializa uma nova instância de <see cref="BuscaLocalRefinamento"/> com dependências específicas.
    /// </summary>
    public BuscaLocalRefinamento(ValidadorRota validador, CalculadoraCustoRota calculadora)
    {
        ArgumentNullException.ThrowIfNull(validador);
        ArgumentNullException.ThrowIfNull(calculadora);
        _validador = validador;
        _calculadora = calculadora;
    }

    /// <summary>
    /// Refina uma lista de rotas iniciais aplicando inversões 2-Opt intra-rota que reduzam o objetivo sem violar restrições.
    /// </summary>
    public List<List<int>> Aplicar2Opt(
        List<List<int>> rotasIniciais,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        CriterioOtimizacao criterio,
        double pesoPrioridade)
    {
        ArgumentNullException.ThrowIfNull(rotasIniciais);
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(matriz);
        ArgumentNullException.ThrowIfNull(frota);

        var rotasRefinadas = new List<List<int>>(rotasIniciais.Count);

        foreach (var rota in rotasIniciais)
        {
            rotasRefinadas.Add(RefinarRota(rota, grafo, matriz, frota, criterio, pesoPrioridade));
        }

        return rotasRefinadas;
    }

    private List<int> RefinarRota(
        IReadOnlyList<int> rotaInicial,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        CriterioOtimizacao criterio,
        double pesoPrioridade)
    {
        var atual = new List<int>(rotaInicial);
        if (atual.Count < 4)
        {
            return atual;
        }

        var validacaoAtual = _validador.Validar(atual, grafo, matriz, frota);
        if (!validacaoAtual.EhValida)
        {
            return atual;
        }

        var metricasAtual = _calculadora.CalcularComValidacao(atual, grafo, matriz, frota, validacaoAtual, pesoPrioridade);
        var melhorMetricaPrimaria = _calculadora.ObterMetricaPrimaria(metricasAtual, criterio);
        var melhorObjetivo = _calculadora.CalcularObjetivoComPrioridade(atual, grafo, metricasAtual, criterio, pesoPrioridade);

        for (var iteracao = 0; iteracao < MaxIteracoesPorRota; iteracao++)
        {
            List<int>? melhorVizinho = null;
            var melhorVizinhoMetrica = melhorMetricaPrimaria;
            var melhorVizinhoObjetivo = melhorObjetivo;

            for (var i = 1; i <= atual.Count - 3; i++)
            {
                for (var j = i + 1; j <= atual.Count - 2; j++)
                {
                    var candidata = InverterSubtrecho(atual, i, j);
                    var validacao = _validador.Validar(candidata, grafo, matriz, frota);
                    if (!validacao.EhValida)
                    {
                        continue;
                    }

                    var metricas = _calculadora.CalcularComValidacao(candidata, grafo, matriz, frota, validacao, pesoPrioridade);
                    var metricaPrimaria = _calculadora.ObterMetricaPrimaria(metricas, criterio);
                    var objetivo = _calculadora.CalcularObjetivoComPrioridade(candidata, grafo, metricas, criterio, pesoPrioridade);

                    if (metricaPrimaria <= melhorMetricaPrimaria + 1e-6 && objetivo < melhorVizinhoObjetivo - 1e-6)
                    {
                        melhorVizinho = candidata;
                        melhorVizinhoMetrica = metricaPrimaria;
                        melhorVizinhoObjetivo = objetivo;
                    }
                }
            }

            if (melhorVizinho is null)
            {
                break;
            }

            atual = melhorVizinho;
            melhorMetricaPrimaria = melhorVizinhoMetrica;
            melhorObjetivo = melhorVizinhoObjetivo;
        }

        return atual;
    }

    private static List<int> InverterSubtrecho(IReadOnlyList<int> rota, int inicio, int fim)
    {
        var novaRota = new List<int>(rota);
        while (inicio < fim)
        {
            (novaRota[inicio], novaRota[fim]) = (novaRota[fim], novaRota[inicio]);
            inicio++;
            fim--;
        }

        return novaRota;
    }
}
