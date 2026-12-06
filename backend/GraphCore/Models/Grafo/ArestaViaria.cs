namespace GraphCore.Models.Grafo;

public sealed class ArestaViaria
{
    public int From { get; set; }
    public int To { get; set; }
    public double DistanceKm { get; set; }
    public double TravelTimeMinutes { get; set; }
    public double TollCostReais { get; set; }
    public bool IsOneWay { get; set; }
}
