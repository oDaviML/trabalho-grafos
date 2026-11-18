using Api.Dtos;

namespace Api.Services;

public interface IHealthService
{
    HealthResponseDto CheckHealth();
}
