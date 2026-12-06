namespace Api.Dtos;

public sealed record DatasetResumoDto(
    string Id,
    string Name,
    string Source,
    int CustomerCount,
    int EdgeCount,
    double VehicleCapacityKg
);

public sealed record DepositoDto(
    int Id,
    double X,
    double Y,
    double ReadyTime,
    double DueDate
);

public sealed record ClienteDto(
    int Id,
    double X,
    double Y,
    double DemandKg,
    double ReadyTime,
    double DueDate,
    double ServiceTime,
    int Priority
);

public sealed record ArestaViariaDto(
    int From,
    int To,
    double DistanceKm,
    double TravelTimeMinutes,
    double TollCostReais,
    bool IsOneWay
);

public sealed record DatasetDetalheDto(
    string Id,
    string Name,
    string Source,
    double VehicleCapacityKg,
    DepositoDto Depot,
    List<ClienteDto> Customers,
    List<ArestaViariaDto> Edges
);
