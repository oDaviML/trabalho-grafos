using Api.Dtos.Roteamento.Requests;
using Api.Dtos.Roteamento.Responses;
using GraphCore.Algorithms;
using GraphCore.Enums;
using GraphCore.Models.Roteamento;

namespace Api.Services;

public sealed class RotasService : IRotasService
{
    private readonly IDatasetService _datasetService;
    private readonly PlanejadorRotas _planejador = new();

    public RotasService(IDatasetService datasetService)
    {
        ArgumentNullException.ThrowIfNull(datasetService);
        _datasetService = datasetService;
    }

    public OtimizarRotasResponseDto? Otimizar(OtimizarRotasRequestDto request, out string? erroValidacao)
    {
        if (!TentarValidarRequisicao(request, out var criterio, out erroValidacao))
            return null;

        var dataset = _datasetService.CarregarEntidadePorId(request.DatasetId);
        if (dataset is null)
            return null;

        var frota = MapearFrota(request.Frota);
        var resultado = _planejador.Executar(dataset, criterio, frota, request.PesoPrioridade);

        return MapearResultado(resultado);
    }

    private static bool TentarValidarRequisicao(
        OtimizarRotasRequestDto? request,
        out CriterioOtimizacao criterio,
        out string? erro)
    {
        criterio = default;
        erro = null;

        if (request is null)
        {
            erro = "Corpo da requisição é obrigatório.";
            return false;
        }

        if (string.IsNullOrWhiteSpace(request.DatasetId))
        {
            erro = "O campo 'datasetId' é obrigatório.";
            return false;
        }

        if (!Enum.TryParse(request.CriterioOtimizacao, true, out criterio) || !Enum.IsDefined(criterio))
        {
            erro = "O campo 'criterioOtimizacao' deve ser 'Distancia', 'Tempo' ou 'CustoOperacional'.";
            return false;
        }

        if (!double.IsFinite(request.PesoPrioridade) || request.PesoPrioridade < 0.0)
        {
            erro = "O campo 'pesoPrioridade' deve ser finito e maior ou igual a zero.";
            return false;
        }

        return TentarValidarFrota(request.Frota, out erro);
    }

    private static bool TentarValidarFrota(FrotaConfigDto? frota, out string? erro)
    {
        erro = null;
        if (frota is null)
        {
            erro = "O objeto 'frota' é obrigatório.";
            return false;
        }

        if (frota.QuantidadeVeiculos <= 0)
        {
            erro = "A quantidade de veículos deve ser maior que zero.";
            return false;
        }

        if (!double.IsFinite(frota.CapacidadeMaximaKg) || frota.CapacidadeMaximaKg <= 0.0)
        {
            erro = "A capacidade máxima da frota deve ser maior que zero.";
            return false;
        }

        if (!double.IsFinite(frota.AutonomiaMaximaKm) || frota.AutonomiaMaximaKm <= 0.0)
        {
            erro = "A autonomia máxima da frota deve ser maior que zero.";
            return false;
        }

        if (!EhNaoNegativoFinito(frota.ConsumoVazioLitrosPorKm) ||
            !EhNaoNegativoFinito(frota.FatorConsumoPorTonKm) ||
            !EhNaoNegativoFinito(frota.PrecoCombustivelReais) ||
            !EhNaoNegativoFinito(frota.CustoHoraMotoristaReais) ||
            !EhNaoNegativoFinito(frota.CustoFixoSaidaReais))
        {
            erro = "Os parâmetros operacionais e de custo da frota devem ser finitos e não negativos.";
            return false;
        }

        return true;
    }

    private static bool EhNaoNegativoFinito(double valor) => double.IsFinite(valor) && valor >= 0.0;

    private static FrotaConfig MapearFrota(FrotaConfigDto dto)
    {
        return new FrotaConfig
        {
            QuantidadeVeiculos = dto.QuantidadeVeiculos,
            CapacidadeMaximaKg = dto.CapacidadeMaximaKg,
            AutonomiaMaximaKm = dto.AutonomiaMaximaKm,
            ConsumoVazioLitrosPorKm = dto.ConsumoVazioLitrosPorKm,
            FatorConsumoPorTonKm = dto.FatorConsumoPorTonKm,
            PrecoCombustivelReais = dto.PrecoCombustivelReais,
            CustoHoraMotoristaReais = dto.CustoHoraMotoristaReais,
            CustoFixoSaidaReais = dto.CustoFixoSaidaReais
        };
    }

    private static OtimizarRotasResponseDto MapearResultado(ResultadoOtimizacao resultado)
    {
        return new OtimizarRotasResponseDto
        {
            CriterioUtilizado = resultado.CriterioUtilizado,
            TempoExecucaoMs = resultado.TempoExecucaoMs,
            Comparativo = new ComparativoRefinamentoDto
            {
                Antes2Opt = MapearMetricas(resultado.Comparativo.Antes2Opt),
                Depois2Opt = MapearMetricas(resultado.Comparativo.Depois2Opt),
                EconomiaPercentual = resultado.Comparativo.EconomiaPercentual
            },
            Rotas = resultado.Rotas.Select(r => new RotaVeiculoDto
            {
                VeiculoId = r.VeiculoId,
                CargaInicialKg = r.CargaInicialKg,
                DistanciaKm = r.DistanciaKm,
                TempoTotalMin = r.TempoTotalMin,
                CombustivelLitros = r.CombustivelLitros,
                CustoTotalReais = r.CustoTotalReais,
                Paradas = r.Paradas.Select(p => new ParadaRotaDto
                {
                    NoId = p.NoId,
                    ChegadaMin = Math.Round(p.ChegadaMin, 2),
                    SaidaMin = Math.Round(p.SaidaMin, 2),
                    PesoRestanteKg = Math.Round(p.PesoRestanteKg, 2)
                }).ToList(),
                CaminhoCompletoNos = r.CaminhoCompletoNos
            }).ToList(),
            NaoAtendidos = resultado.NaoAtendidos.Select(n => new ClienteNaoAtendidoDto
            {
                ClienteId = n.ClienteId,
                Motivo = n.Motivo
            }).ToList()
        };
    }

    private static MetricasResumoDto MapearMetricas(MetricasResumo origem)
    {
        return new MetricasResumoDto
        {
            DistanciaKm = origem.DistanciaKm,
            TempoTotalMin = origem.TempoTotalMin,
            CombustivelLitros = origem.CombustivelLitros,
            CustoTotalReais = origem.CustoTotalReais
        };
    }
}
