using Api.Dtos.Roteamento.Requests;
using Api.Dtos.Roteamento.Responses;

namespace Api.Services;

public interface IRotasService
{
    OtimizarRotasResponseDto? Otimizar(OtimizarRotasRequestDto request, out string? erroValidacao);
}
