namespace GraphCore.Models.Grafo;

public abstract class Vertice
{
    public int Id { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double ReadyTime { get; set; }
    public double DueDate { get; set; }
}
