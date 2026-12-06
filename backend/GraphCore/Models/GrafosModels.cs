namespace GraphCore.Models;

public abstract record Vertice(
    int Id,
    double X,
    double Y,
    double ReadyTime,
    double DueDate
);

public sealed record Deposito(
    int Id,
    double X,
    double Y,
    double ReadyTime,
    double DueDate
) : Vertice(Id, X, Y, ReadyTime, DueDate);

public sealed record Cliente(
    int Id,
    double X,
    double Y,
    double ReadyTime,
    double DueDate,
    double DemandKg,
    double ServiceTime,
    int Priority
) : Vertice(Id, X, Y, ReadyTime, DueDate);

public sealed record ArestaViaria(
    int From,
    int To,
    double DistanceKm,
    double TravelTimeMinutes,
    double TollCostReais,
    bool IsOneWay
);

public sealed record DatasetLogistico(
    string Id,
    string Name,
    string Source,
    double VehicleCapacityKg,
    Deposito Depot,
    List<Cliente> Customers,
    List<ArestaViaria> Edges
);

public sealed record DatasetResumo(
    string Id,
    string Name,
    string Source,
    int CustomerCount,
    int EdgeCount,
    double VehicleCapacityKg
);
