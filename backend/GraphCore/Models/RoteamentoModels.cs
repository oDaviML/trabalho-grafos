namespace GraphCore.Models;

public sealed record FrotaConfig(
    int QuantidadeVeiculos,
    double CapacidadeMaximaKg,
    double AutonomiaMaximaKm,
    double ConsumoVazioLitrosPorKm,
    double FatorConsumoPorTonKm,
    double PrecoCombustivelReais,
    double CustoHoraMotoristaReais,
    double CustoFixoSaidaReais
);

public sealed record ClienteNaoAtendido(
    int ClienteId,
    string Motivo
);

public sealed record ParadaRota(
    int NoId,
    double ChegadaMin,
    double SaidaMin,
    double PesoRestanteKg
);

public sealed record MetricasResumo(
    double DistanciaKm,
    double TempoTotalMin,
    double CombustivelLitros,
    double CustoTotalReais
);

public sealed record ComparativoRefinamento(
    MetricasResumo Antes2Opt,
    MetricasResumo Depois2Opt,
    double EconomiaPercentual
);

public sealed record RotaVeiculo(
    int VeiculoId,
    double CargaInicialKg,
    double DistanciaKm,
    double TempoTotalMin,
    double CombustivelLitros,
    double CustoTotalReais,
    List<ParadaRota> Paradas,
    List<int> CaminhoCompletoNos
);

public sealed record ResultadoOtimizacao(
    string CriterioUtilizado,
    double TempoExecucaoMs,
    ComparativoRefinamento Comparativo,
    List<RotaVeiculo> Rotas,
    List<ClienteNaoAtendido> NaoAtendidos
);

public sealed record ResultadoConectividade(
    List<int> ClientesValidos,
    List<ClienteNaoAtendido> NaoAtendidos
);

public sealed record ResultadoValidacaoRota(
    bool EhValida,
    string? MotivoInviabilidade,
    double CargaTotalKg,
    double DistanciaTotalKm,
    double TempoTotalMin,
    List<ParadaRota> Paradas
);

public sealed record SolucaoInicial(
    List<List<int>> RotasPorVeiculo,
    List<ClienteNaoAtendido> NaoAtendidosRestantes
);

public sealed record MetricasRota(
    double CargaInicialKg,
    double DistanciaKm,
    double TempoTotalMin,
    double CombustivelLitros,
    double CustoTotalReais,
    List<ParadaRota> Paradas
);
