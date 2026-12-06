namespace Api.Dtos.Roteamento.Responses;

public sealed class RotaVeiculoDto
{
    public int VeiculoId { get; set; }
    public double CargaInicialKg { get; set; }
    public double DistanciaKm { get; set; }
    public double TempoTotalMin { get; set; }
    public double CombustivelLitros { get; set; }
    public double CustoTotalReais { get; set; }
    public List<ParadaRotaDto> Paradas { get; set; } = [];
    public List<int> CaminhoCompletoNos { get; set; } = [];
}
