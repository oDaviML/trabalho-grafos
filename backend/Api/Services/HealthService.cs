using Api.Dtos;

namespace Api.Services;

public sealed class HealthService : IHealthService
{
    public HealthResponseDto CheckHealth()
    {
        return new HealthResponseDto(
            "Healthy",
            "Api",
            DateTime.UtcNow
        );
    }
}
