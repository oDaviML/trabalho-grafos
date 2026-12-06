namespace Api.Dtos.Datasets;

public sealed class ArestaViariaDto
{
    public int From { get; set; }
    public int To { get; set; }
    public double DistanceKm { get; set; }
    public double TravelTimeMinutes { get; set; }
    public double TollCostReais { get; set; }
    public bool IsOneWay { get; set; }
}
