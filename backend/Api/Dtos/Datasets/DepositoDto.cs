namespace Api.Dtos.Datasets;

public sealed class DepositoDto
{
    public int Id { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double ReadyTime { get; set; }
    public double DueDate { get; set; }
}
