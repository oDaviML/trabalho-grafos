namespace GraphCore.Models.Grafo;

public sealed class Cliente : Vertice
{
    public double DemandKg { get; set; }
    public double ServiceTime { get; set; }
    public int Priority { get; set; }
}
