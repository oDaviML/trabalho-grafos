namespace Api.Dtos.Roteamento.Requests;

public sealed class FrotaConfigDto
{
    public int QuantidadeVeiculos { get; set; }
    public double CapacidadeMaximaKg { get; set; }
    public double AutonomiaMaximaKm { get; set; }
    public double ConsumoVazioLitrosPorKm { get; set; }
    public double FatorConsumoPorTonKm { get; set; }
    public double PrecoCombustivelReais { get; set; }
    public double CustoHoraMotoristaReais { get; set; }
    public double CustoFixoSaidaReais { get; set; }
}
