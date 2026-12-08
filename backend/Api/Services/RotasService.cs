using System.Diagnostics;
using Api.Dtos.Roteamento.Requests;
using Api.Dtos.Roteamento.Responses;
using GraphCore.Algorithms;
using GraphCore.Enums;
using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace Api.Services;

public sealed class RotasService : IRotasService
{
    private readonly IDatasetService _datasetService;
    private readonly DatasetLoader _loader = new();
    private readonly BfsConectividade _bfs = new();
    private readonly DijkstraMatriz _dijkstra = new();
    private readonly ValidadorRota _validador = new();
    private readonly VizinhoMaisProximo _vizinhoMaisProximo = new();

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

        var stopwatch = Stopwatch.StartNew();
        var frota = MapearFrota(request.Frota);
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
            request.PesoPrioridade);

        var rotasDto = MontarRotas(solucaoInicial.RotasPorVeiculo, grafo, matriz, frota);
        var naoAtendidos = CombinarNaoAtendidos(conectividade.NaoAtendidos, solucaoInicial.NaoAtendidosRestantes);
        var resumo = SomarMetricas(rotasDto);

        stopwatch.Stop();

        return new OtimizarRotasResponseDto
        {
            CriterioUtilizado = criterio.ToString(),
            TempoExecucaoMs = Math.Round(stopwatch.Elapsed.TotalMilliseconds, 3),
            Comparativo = new ComparativoRefinamentoDto
            {
                Antes2Opt = resumo,
                Depois2Opt = ClonarMetricas(resumo),
                EconomiaPercentual = 0.0
            },
            Rotas = rotasDto,
            NaoAtendidos = naoAtendidos
        };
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

    private List<RotaVeiculoDto> MontarRotas(
        IReadOnlyList<List<int>> rotasPorVeiculo,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota)
    {
        var rotasDto = new List<RotaVeiculoDto>(rotasPorVeiculo.Count);

        for (var i = 0; i < rotasPorVeiculo.Count; i++)
        {
            var sequencia = rotasPorVeiculo[i];
            var validacao = _validador.Validar(sequencia, grafo, matriz, frota);
            var caminhoCompleto = ReconstruirCaminhoCompleto(sequencia, matriz);
            var (litros, custo) = CalcularCustosRota(sequencia, validacao.CargaTotalKg, grafo, matriz, frota);

            rotasDto.Add(new RotaVeiculoDto
            {
                VeiculoId = i + 1,
                CargaInicialKg = Math.Round(validacao.CargaTotalKg, 2),
                DistanciaKm = Math.Round(validacao.DistanciaTotalKm, 2),
                TempoTotalMin = Math.Round(validacao.TempoTotalMin, 2),
                CombustivelLitros = Math.Round(litros, 2),
                CustoTotalReais = Math.Round(custo, 2),
                Paradas = validacao.Paradas.Select(p => new ParadaRotaDto
                {
                    NoId = p.NoId,
                    ChegadaMin = Math.Round(p.ChegadaMin, 2),
                    SaidaMin = Math.Round(p.SaidaMin, 2),
                    PesoRestanteKg = Math.Round(p.PesoRestanteKg, 2)
                }).ToList(),
                CaminhoCompletoNos = caminhoCompleto
            });
        }

        return rotasDto;
    }

    private static List<int> ReconstruirCaminhoCompleto(IReadOnlyList<int> sequencia, IMatrizCaminhos matriz)
    {
        var caminhoCompleto = new List<int>();

        for (var i = 1; i < sequencia.Count; i++)
        {
            var trecho = matriz.ObterCaminho(sequencia[i - 1], sequencia[i]);
            var inicio = i == 1 ? 0 : 1;
            for (var j = inicio; j < trecho.Count; j++)
                caminhoCompleto.Add(trecho[j]);
        }

        return caminhoCompleto;
    }

    private static (double Litros, double CustoReais) CalcularCustosRota(
        IReadOnlyList<int> sequencia,
        double cargaInicialKg,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota)
    {
        var pesoAtualKg = cargaInicialKg;
        var litrosTotais = 0.0;
        var custoTotal = frota.CustoFixoSaidaReais;

        for (var i = 1; i < sequencia.Count; i++)
        {
            var origemId = sequencia[i - 1];
            var destinoId = sequencia[i];
            var distancia = matriz.ObterDistanciaKm(origemId, destinoId);
            var tempo = matriz.ObterTempoMin(origemId, destinoId);
            var pedagio = matriz.ObterPedagioReais(origemId, destinoId);

            var litrosTrecho = distancia * (frota.ConsumoVazioLitrosPorKm + (frota.FatorConsumoPorTonKm * (pesoAtualKg / 1000.0)));
            litrosTotais += litrosTrecho;
            custoTotal += (litrosTrecho * frota.PrecoCombustivelReais)
                          + ((tempo / 60.0) * frota.CustoHoraMotoristaReais)
                          + pedagio;

            if (grafo.ObterVertice(destinoId) is Cliente cliente)
                pesoAtualKg -= cliente.DemandKg;
        }

        return (litrosTotais, custoTotal);
    }

    private static List<ClienteNaoAtendidoDto> CombinarNaoAtendidos(
        IReadOnlyList<ClienteNaoAtendido> daBfs,
        IReadOnlyList<ClienteNaoAtendido> daHeuristica)
    {
        return daBfs.Concat(daHeuristica)
            .OrderBy(n => n.ClienteId)
            .Select(n => new ClienteNaoAtendidoDto
            {
                ClienteId = n.ClienteId,
                Motivo = n.Motivo
            })
            .ToList();
    }

    private static MetricasResumoDto SomarMetricas(IReadOnlyList<RotaVeiculoDto> rotas)
    {
        return new MetricasResumoDto
        {
            DistanciaKm = Math.Round(rotas.Sum(r => r.DistanciaKm), 2),
            TempoTotalMin = Math.Round(rotas.Sum(r => r.TempoTotalMin), 2),
            CombustivelLitros = Math.Round(rotas.Sum(r => r.CombustivelLitros), 2),
            CustoTotalReais = Math.Round(rotas.Sum(r => r.CustoTotalReais), 2)
        };
    }

    private static MetricasResumoDto ClonarMetricas(MetricasResumoDto origem)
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
