namespace GraphCore.Algorithms;

public interface IMatrizCaminhos
{
    bool ExisteCaminho(int origemId, int destinoId);
    double ObterDistanciaKm(int origemId, int destinoId);
    double ObterTempoMin(int origemId, int destinoId);
    double ObterPedagioReais(int origemId, int destinoId);
    IReadOnlyList<int> ObterCaminho(int origemId, int destinoId);
}
