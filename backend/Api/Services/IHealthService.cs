using Api.Dtos.Health;

namespace Api.Services;

public interface IHealthService
{
    HealthResponseDto CheckHealth();
}
