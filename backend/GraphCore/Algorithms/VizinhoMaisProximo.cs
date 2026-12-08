using GraphCore.Enums;
using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Implementa a heurística construtiva do Vizinho Mais Próximo adaptado com prioridade
/// para gerar uma solução inicial viável de roteamento de veículos (CVRPTW).
/// </summary>
public sealed class VizinhoMaisProximo
{
    private const string MotivoNaoAtendido = "Frota ou janela de tempo insuficiente";
    private readonly ValidadorRota _validador;

    /// <summary>
    /// Inicializa uma nova instância de <see cref="VizinhoMaisProximo"/> utilizando um <see cref="ValidadorRota"/> padrão.
    /// </summary>
    public VizinhoMaisProximo()
        : this(new ValidadorRota())
    {
    }

    /// <summary>
    /// Inicializa uma nova instância de <see cref="VizinhoMaisProximo"/> com um validador de rotas específico.
    /// </summary>
    /// <param name="validador">Validador responsável por verificar capacidade, autonomia, conectividade e janelas de tempo.</param>
    public VizinhoMaisProximo(ValidadorRota validador)
    {
        ArgumentNullException.ThrowIfNull(validador);
        _validador = validador;
    }

    /// <summary>
    /// Constrói uma solução inicial viável alocando os clientes válidos às rotas da frota disponível.
    /// Complexidade de pior caso: O(n² · k), onde n é o número de clientes válidos e k o tamanho máximo de uma rota.
    /// </summary>
    /// <param name="grafo">Grafo direcionado contendo depósito e clientes.</param>
    /// <param name="clientesValidos">Lista de IDs dos clientes elegíveis ao atendimento.</param>
    /// <param name="matriz">Matriz de caminhos mínimos previamente calculada.</param>
    /// <param name="frota">Parâmetros de frota, capacidade, autonomia e custos operacionais.</param>
    /// <param name="criterio">Critério de otimização utilizado para o cálculo do custo marginal.</param>
    /// <param name="pesoPrioridade">Peso aplicado ao bônus de prioridade dos clientes (deve ser não negativo).</param>
    /// <returns>Solução inicial contendo as rotas viáveis por veículo e os clientes eventualmente não atendidos.</returns>
    public SolucaoInicial ConstruirSolucao(
        IGrafoDirecionado grafo,
        IReadOnlyList<int> clientesValidos,
        IMatrizCaminhos matriz,
        FrotaConfig frota,
        CriterioOtimizacao criterio,
        double pesoPrioridade)
    {
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(clientesValidos);
        ArgumentNullException.ThrowIfNull(matriz);
        ArgumentNullException.ThrowIfNull(frota);

        if (!double.IsFinite(pesoPrioridade) || pesoPrioridade < 0.0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(pesoPrioridade),
                pesoPrioridade,
                "O peso de prioridade deve ser um número finito não negativo.");
        }

        ValidarCriterio(criterio);

        var solucao = new SolucaoInicial();
        if (clientesValidos.Count == 0)
        {
            return solucao;
        }

        var deposito = ObterDeposito(grafo);
        var clientesPendentes = InicializarClientesPendentes(grafo, clientesValidos);

        for (var veiculo = 0; veiculo < frota.QuantidadeVeiculos && clientesPendentes.Count > 0; veiculo++)
        {
            var rotaAtual = new List<int> { deposito.Id };
            var rotaCandidata = new List<int> { deposito.Id, 0, deposito.Id };
            var cargaAtualKg = 0.0;
            var tempoAtualMin = deposito.ReadyTime;

            while (clientesPendentes.Count > 0)
            {
                var atualId = rotaAtual[^1];
                Cliente? melhorCandidato = null;
                var melhorScore = double.PositiveInfinity;
                ResultadoValidacaoRota? melhorValidacao = null;

                foreach (var candidato in clientesPendentes.Values)
                {
                    if (cargaAtualKg + candidato.DemandKg > frota.CapacidadeMaximaKg)
                    {
                        continue;
                    }

                    if (!matriz.ExisteCaminho(atualId, candidato.Id) || !matriz.ExisteCaminho(candidato.Id, deposito.Id))
                    {
                        continue;
                    }

                    if (tempoAtualMin + matriz.ObterTempoMin(atualId, candidato.Id) > candidato.DueDate)
                    {
                        continue;
                    }

                    rotaCandidata[^2] = candidato.Id;
                    var validacao = _validador.Validar(rotaCandidata, grafo, matriz, frota);
                    if (!validacao.EhValida)
                    {
                        continue;
                    }

                    var score = CalcularScoreCandidato(atualId, candidato, matriz, criterio, frota, pesoPrioridade);
                    if (!double.IsFinite(score))
                    {
                        continue;
                    }

                    if (EhMelhorCandidato(candidato, score, melhorCandidato, melhorScore, pesoPrioridade))
                    {
                        melhorCandidato = candidato;
                        melhorScore = score;
                        melhorValidacao = validacao;
                    }
                }

                if (melhorCandidato is null)
                {
                    break;
                }

                rotaAtual.Add(melhorCandidato.Id);
                clientesPendentes.Remove(melhorCandidato.Id);
                cargaAtualKg = melhorValidacao!.CargaTotalKg;
                tempoAtualMin = melhorValidacao.Paradas[^2].SaidaMin;

                rotaCandidata[^2] = melhorCandidato.Id;
                rotaCandidata[^1] = 0;
                rotaCandidata.Add(deposito.Id);
            }

            if (rotaAtual.Count == 1)
            {
                break;
            }

            rotaAtual.Add(deposito.Id);
            solucao.RotasPorVeiculo.Add(rotaAtual);
        }

        foreach (var clienteId in clientesPendentes.Keys.OrderBy(id => id))
        {
            solucao.NaoAtendidosRestantes.Add(new ClienteNaoAtendido
            {
                ClienteId = clienteId,
                Motivo = MotivoNaoAtendido
            });
        }

        return solucao;
    }

    private static double CalcularScoreCandidato(
        int atualId,
        Cliente candidato,
        IMatrizCaminhos matriz,
        CriterioOtimizacao criterio,
        FrotaConfig frota,
        double pesoPrioridade)
    {
        if (!matriz.ExisteCaminho(atualId, candidato.Id))
        {
            return double.PositiveInfinity;
        }

        var custoMarginal = CalcularCustoMarginal(atualId, candidato.Id, matriz, criterio, frota);
        if (!double.IsFinite(custoMarginal))
        {
            return double.PositiveInfinity;
        }

        var fatorPrioridade = Math.Max(0, 4 - candidato.Priority);
        var denominador = 1.0 + (pesoPrioridade * fatorPrioridade);
        return custoMarginal / denominador;
    }

    private static double CalcularCustoMarginal(
        int origemId,
        int destinoId,
        IMatrizCaminhos matriz,
        CriterioOtimizacao criterio,
        FrotaConfig frota)
    {
        return criterio switch
        {
            CriterioOtimizacao.Distancia => matriz.ObterDistanciaKm(origemId, destinoId),
            CriterioOtimizacao.Tempo => matriz.ObterTempoMin(origemId, destinoId),
            CriterioOtimizacao.CustoOperacional =>
                (matriz.ObterDistanciaKm(origemId, destinoId) * frota.ConsumoVazioLitrosPorKm * frota.PrecoCombustivelReais)
                + ((matriz.ObterTempoMin(origemId, destinoId) / 60.0) * frota.CustoHoraMotoristaReais)
                + matriz.ObterPedagioReais(origemId, destinoId),
            _ => throw new ArgumentOutOfRangeException(nameof(criterio), criterio, "Critério de otimização inválido.")
        };
    }

    private static bool EhMelhorCandidato(
        Cliente candidato,
        double score,
        Cliente? melhorAtual,
        double melhorScore,
        double pesoPrioridade)
    {
        if (melhorAtual is null)
        {
            return true;
        }

        if (score < melhorScore)
        {
            return true;
        }

        if (score > melhorScore)
        {
            return false;
        }

        if (pesoPrioridade > 0.0 && candidato.Priority != melhorAtual.Priority)
        {
            return candidato.Priority < melhorAtual.Priority;
        }

        return candidato.Id < melhorAtual.Id;
    }

    private static Deposito ObterDeposito(IGrafoDirecionado grafo)
    {
        if (grafo.ContemVertice(0) && grafo.ObterVertice(0) is Deposito depositoPadrao)
        {
            return depositoPadrao;
        }

        var deposito = grafo.ObterVertices().OfType<Deposito>().FirstOrDefault();
        return deposito ?? throw new InvalidOperationException("Nenhum vértice de depósito foi encontrado no grafo.");
    }

    private static Dictionary<int, Cliente> InicializarClientesPendentes(
        IGrafoDirecionado grafo,
        IReadOnlyList<int> clientesValidos)
    {
        var pendentes = new Dictionary<int, Cliente>(clientesValidos.Count);

        foreach (var clienteId in clientesValidos)
        {
            if (pendentes.ContainsKey(clienteId))
            {
                continue;
            }

            if (!grafo.ContemVertice(clienteId))
            {
                throw new KeyNotFoundException($"Cliente {clienteId} não encontrado no grafo.");
            }

            if (grafo.ObterVertice(clienteId) is not Cliente cliente)
            {
                throw new ArgumentException($"Vértice {clienteId} não corresponde a um cliente válido.", nameof(clientesValidos));
            }

            pendentes.Add(clienteId, cliente);
        }

        return pendentes;
    }

    private static void ValidarCriterio(CriterioOtimizacao criterio)
    {
        if (criterio is not (CriterioOtimizacao.Distancia or CriterioOtimizacao.Tempo or CriterioOtimizacao.CustoOperacional))
        {
            throw new ArgumentOutOfRangeException(nameof(criterio), criterio, "Critério de otimização inválido.");
        }
    }
}
