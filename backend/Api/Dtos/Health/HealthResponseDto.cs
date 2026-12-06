namespace Api.Dtos.Health;

public sealed class HealthResponseDto
{
    public string Status { get; set; } = string.Empty;
    public string Service { get; set; } = string.Empty;
    public DateTime TimestampUtc { get; set; }
}
