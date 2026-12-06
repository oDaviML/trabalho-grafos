namespace Api.Dtos.Datasets;

public sealed class ClienteDto
{
    public int Id { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double DemandKg { get; set; }
    public double ReadyTime { get; set; }
    public double DueDate { get; set; }
    public double ServiceTime { get; set; }
    public int Priority { get; set; }
}
