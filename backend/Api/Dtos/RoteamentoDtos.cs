namespace Api.Dtos;

public sealed record FrotaConfigDto(
    int QuantidadeVeiculos,
    double CapacidadeMaximaKg,
    double AutonomiaMaximaKm,
    double ConsumoVazioLitrosPorKm,
    double FatorConsumoPorTonKm,
    double PrecoCombustivelReais,
    double CustoHoraMotoristaReais,
    double CustoFixoSaidaReais
);

public sealed record OtimizarRotasRequestDto(
    string DatasetId,
    string CriterioOtimizacao,
    double PesoPrioridade,
    FrotaConfigDto Frota
);

public sealed record ClienteNaoAtendidoDto(
    int ClienteId,
    string Motivo
);

public sealed record ParadaRotaDto(
    int NoId,
    double ChegadaMin,
    double SaidaMin,
    double PesoRestanteKg
);

public sealed record MetricasResumoDto(
    double DistanciaKm,
    double TempoTotalMin,
    double CombustivelLitros,
    double CustoTotalReais
);

public sealed record ComparativoRefinamentoDto(
    MetricasResumoDto Antes2Opt,
    MetricasResumoDto Depois2Opt,
    double EconomiaPercentual
);

public sealed record RotaVeiculoDto(
    int VeiculoId,
    double CargaInicialKg,
    double DistanciaKm,
    double TempoTotalMin,
    double CombustivelLitros,
    double CustoTotalReais,
    List<ParadaRotaDto> Paradas,
    List<int> CaminhoCompletoNos
);

public sealed record OtimizarRotasResponseDto(
    string CriterioUtilizado,
    double TempoExecucaoMs,
    ComparativoRefinamentoDto Comparativo,
    List<RotaVeiculoDto> Rotas,
    List<ClienteNaoAtendidoDto> NaoAtendidos
);
