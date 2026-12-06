using Api.Dtos.Health;

namespace Api.Services;

public sealed class HealthService : IHealthService
{
    public HealthResponseDto CheckHealth()
    {
        return new HealthResponseDto
        {
            Status = "Healthy",
            Service = "Api",
            TimestampUtc = DateTime.UtcNow
        };
    }
}
