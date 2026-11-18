namespace Api.Dtos;

public sealed record HealthResponseDto(
    string Status,
    string Service,
    DateTime TimestampUtc
);
