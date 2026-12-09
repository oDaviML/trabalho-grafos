using GraphCore.Enums;
using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Calcula métricas operacionais e custo dinâmico de rotas considerando variação da carga ao longo do trajeto.
/// </summary>
public sealed class CalculadoraCustoRota
{
    private readonly ValidadorRota _validador;

    /// <summary>
    /// Inicializa uma nova instância de <see cref="CalculadoraCustoRota"/>.
    /// </summary>
    public CalculadoraCustoRota()
        : this(new ValidadorRota())
    {
    }

    /// <summary>
    /// Inicializa uma nova instância de <see cref="CalculadoraCustoRota"/> com validador específico.
    /// </summary>
    public CalculadoraCustoRota(ValidadorRota validador)
    {
        ArgumentNullException.ThrowIfNull(validador);
        _validador = validador;
    }

    /// <summary>
    /// Calcula distância, tempo, consumo dinâmico de combustível e custo total operacional de uma rota.
    /// </summary>
    public MetricasRota Calcular(
        IReadOnlyList<int> rota,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        double pesoPrioridade = 0.0)
    {
        ArgumentNullException.ThrowIfNull(rota);
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(matriz);
        ArgumentNullException.ThrowIfNull(frota);

        var validacao = _validador.Validar(rota, grafo, matriz, frota);
        return CalcularComValidacao(rota, grafo, matriz, frota, validacao, pesoPrioridade);
    }

    internal MetricasRota CalcularComValidacao(
        IReadOnlyList<int> rota,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        ResultadoValidacaoRota validacao,
        double pesoPrioridade)
    {
        if (!validacao.EhValida)
        {
            return new MetricasRota
            {
                CargaInicialKg = validacao.CargaTotalKg,
                DistanciaKm = double.PositiveInfinity,
                TempoTotalMin = double.PositiveInfinity,
                CombustivelLitros = double.PositiveInfinity,
                CustoTotalReais = double.PositiveInfinity,
                Paradas = validacao.Paradas
            };
        }

        var pesoAtualKg = validacao.CargaTotalKg;
        var litrosTotais = 0.0;
        var custoTotal = rota.Count > 2 ? frota.CustoFixoSaidaReais : 0.0;

        for (var i = 1; i < rota.Count; i++)
        {
            var origemId = rota[i - 1];
            var destinoId = rota[i];
            var distancia = matriz.ObterDistanciaKm(origemId, destinoId);
            var tempo = matriz.ObterTempoMin(origemId, destinoId);
            var pedagio = matriz.ObterPedagioReais(origemId, destinoId);

            var litrosTrecho = distancia * (frota.ConsumoVazioLitrosPorKm + (frota.FatorConsumoPorTonKm * (pesoAtualKg / 1000.0)));
            litrosTotais += litrosTrecho;
            custoTotal += (litrosTrecho * frota.PrecoCombustivelReais)
                          + ((tempo / 60.0) * frota.CustoHoraMotoristaReais)
                          + pedagio;

            if (grafo.ObterVertice(destinoId) is Cliente cliente)
            {
                pesoAtualKg = Math.Max(0.0, pesoAtualKg - cliente.DemandKg);
            }
        }

        _ = pesoPrioridade;

        return new MetricasRota
        {
            CargaInicialKg = validacao.CargaTotalKg,
            DistanciaKm = validacao.DistanciaTotalKm,
            TempoTotalMin = validacao.TempoTotalMin,
            CombustivelLitros = litrosTotais,
            CustoTotalReais = custoTotal,
            Paradas = validacao.Paradas
        };
    }

    internal double ObterMetricaPrimaria(MetricasRota metricas, CriterioOtimizacao criterio)
    {
        return criterio switch
        {
            CriterioOtimizacao.Distancia => metricas.DistanciaKm,
            CriterioOtimizacao.Tempo => metricas.TempoTotalMin,
            CriterioOtimizacao.CustoOperacional => metricas.CustoTotalReais,
            _ => throw new ArgumentOutOfRangeException(nameof(criterio), criterio, "Critério de otimização inválido.")
        };
    }

    internal double CalcularObjetivoComPrioridade(
        IReadOnlyList<int> rota,
        IGrafoDirecionado grafo,
        MetricasRota metricas,
        CriterioOtimizacao criterio,
        double pesoPrioridade)
    {
        var baseObjetivo = ObterMetricaPrimaria(metricas, criterio);
        if (!double.IsFinite(baseObjetivo) || pesoPrioridade <= 0.0)
        {
            return baseObjetivo;
        }

        var penalidade = 0.0;
        for (var i = 1; i < rota.Count - 1; i++)
        {
            if (grafo.ObterVertice(rota[i]) is Cliente cliente)
            {
                var fatorUrgencia = Math.Max(0, 3 - cliente.Priority);
                penalidade += pesoPrioridade * 0.01 * fatorUrgencia * i;
            }
        }

        return baseObjetivo + penalidade;
    }
}
