using GraphCore.Models;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

public interface IBfsConectividade
{
    HashSet<int> CalcularAlcancaveis(IGrafoDirecionado grafo, int origemId);
    ResultadoConectividade FiltrarClientesViaveis(
        IGrafoDirecionado grafo,
        IGrafoDirecionado transposto,
        int depositoId,
        double capacidadeMaxKg
    );
}

public interface IValidadorRota
{
    ResultadoValidacaoRota Validar(
        IReadOnlyList<int> sequenciaNos,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota
    );
}

public interface IDijkstraMatriz
{
    IMatrizCaminhos ConstruirMatriz(
        IGrafoDirecionado grafo,
        IReadOnlyList<int> nosRelevantes,
        CriterioOtimizacao criterio,
        FrotaConfig frota
    );
}

public interface IVizinhoMaisProximo
{
    SolucaoInicial ConstruirSolucao(
        IGrafoDirecionado grafo,
        IReadOnlyList<int> clientesValidos,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        CriterioOtimizacao criterio,
        double pesoPrioridade
    );
}

public interface ICalculadoraCustoRota
{
    MetricasRota Calcular(
        IReadOnlyList<int> rota,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        double pesoPrioridade
    );
}

public interface IBuscaLocal2Opt
{
    List<List<int>> Aplicar2Opt(
        IReadOnlyList<IReadOnlyList<int>> rotasIniciais,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        CriterioOtimizacao criterio,
        double pesoPrioridade
    );
}

public interface IPlanejadorRotas
{
    ResultadoOtimizacao Executar(
        DatasetLogistico dataset,
        CriterioOtimizacao criterio,
        FrotaConfig frota,
        double pesoPrioridade
    );
}
