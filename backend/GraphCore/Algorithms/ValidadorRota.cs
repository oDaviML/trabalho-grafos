using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

/// <summary>
/// Valida restrições de capacidade, autonomia, conectividade e janelas de tempo de uma rota em complexidade O(k).
/// </summary>
public sealed class ValidadorRota
{
    /// <summary>
    /// Verifica a viabilidade operacional de uma sequência de paradas iniciada e encerrada no depósito.
    /// </summary>
    /// <param name="sequenciaNos">Sequência ordenada de IDs de vértices, começando e terminando no depósito.</param>
    /// <param name="grafo">Grafo direcionado contendo depósito e clientes.</param>
    /// <param name="matriz">Matriz de caminhos mínimos com distâncias e tempos entre pares de vértices.</param>
    /// <param name="frota">Parâmetros de capacidade e autonomia da frota.</param>
    /// <returns>Resultado indicando se a rota é válida, eventual motivo de inviabilidade e horários/pesos calculados por parada.</returns>
    public ResultadoValidacaoRota Validar(
        IReadOnlyList<int> sequenciaNos,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota)
    {
        ArgumentNullException.ThrowIfNull(sequenciaNos);
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(matriz);
        ArgumentNullException.ThrowIfNull(frota);

        if (!TentarObterDeposito(sequenciaNos, grafo, out var deposito, out var erroDeposito))
            return Invalida(erroDeposito!);

        if (!TentarCalcularCarga(sequenciaNos, grafo, frota.CapacidadeMaximaKg, out var cargaTotalKg, out var erroCarga))
            return Invalida(erroCarga!, cargaTotalKg);

        return SimularTrajeto(sequenciaNos, deposito!, cargaTotalKg, grafo, matriz, frota);
    }

    private static bool TentarObterDeposito(
        IReadOnlyList<int> sequenciaNos,
        IGrafoDirecionado grafo,
        out Deposito? deposito,
        out string? erro)
    {
        deposito = null;
        erro = null;

        if (sequenciaNos.Count < 2)
        {
            erro = "Rota deve conter depósito de origem e retorno.";
            return false;
        }

        var depositoId = sequenciaNos[0];
        if (sequenciaNos[^1] != depositoId)
        {
            erro = "Rota deve iniciar e terminar no mesmo depósito.";
            return false;
        }

        if (!grafo.ContemVertice(depositoId) || grafo.ObterVertice(depositoId) is not Deposito encontrado)
        {
            erro = $"Depósito {depositoId} não encontrado no grafo.";
            return false;
        }

        deposito = encontrado;
        return true;
    }

    private static bool TentarCalcularCarga(
        IReadOnlyList<int> sequenciaNos,
        IGrafoDirecionado grafo,
        double capacidadeMaximaKg,
        out double cargaTotalKg,
        out string? erro)
    {
        cargaTotalKg = 0.0;
        erro = null;
        var visitados = new HashSet<int>();

        for (var i = 1; i < sequenciaNos.Count - 1; i++)
        {
            var clienteId = sequenciaNos[i];
            if (!grafo.ContemVertice(clienteId) || grafo.ObterVertice(clienteId) is not Cliente cliente)
            {
                erro = $"Cliente {clienteId} não encontrado no grafo.";
                return false;
            }

            if (!visitados.Add(clienteId))
            {
                erro = $"Cliente {clienteId} duplicado na mesma rota.";
                return false;
            }

            cargaTotalKg += cliente.DemandKg;
        }

        if (cargaTotalKg > capacidadeMaximaKg)
        {
            erro = $"Carga total ({cargaTotalKg:F2} kg) excede a capacidade máxima ({capacidadeMaximaKg:F2} kg).";
            return false;
        }

        return true;
    }

    private static ResultadoValidacaoRota SimularTrajeto(
        IReadOnlyList<int> sequenciaNos,
        Deposito deposito,
        double cargaTotalKg,
        IGrafoDirecionado grafo,
        IMatrizCaminhos matriz,
        FrotaConfig frota)
    {
        var paradas = new List<ParadaRota>(sequenciaNos.Count)
        {
            new()
            {
                NoId = deposito.Id,
                ChegadaMin = deposito.ReadyTime,
                SaidaMin = deposito.ReadyTime,
                PesoRestanteKg = cargaTotalKg
            }
        };

        var tempoAtual = deposito.ReadyTime;
        var pesoRestante = cargaTotalKg;
        var distanciaTotalKm = 0.0;

        for (var i = 1; i < sequenciaNos.Count; i++)
        {
            var origemId = sequenciaNos[i - 1];
            var destinoId = sequenciaNos[i];

            if (!matriz.ExisteCaminho(origemId, destinoId))
                return Invalida($"Não existe caminho viável entre os vértices {origemId} e {destinoId}.", cargaTotalKg, distanciaTotalKm, tempoAtual - deposito.ReadyTime);

            var distanciaTrecho = matriz.ObterDistanciaKm(origemId, destinoId);
            var tempoTrecho = matriz.ObterTempoMin(origemId, destinoId);

            if (!double.IsFinite(distanciaTrecho) || !double.IsFinite(tempoTrecho))
                return Invalida($"Custo inválido entre os vértices {origemId} e {destinoId}.", cargaTotalKg, distanciaTotalKm, tempoAtual - deposito.ReadyTime);

            distanciaTotalKm += distanciaTrecho;
            if (distanciaTotalKm > frota.AutonomiaMaximaKm)
                return Invalida($"Distância total ({distanciaTotalKm:F2} km) excede a autonomia máxima ({frota.AutonomiaMaximaKm:F2} km).", cargaTotalKg, distanciaTotalKm, tempoAtual - deposito.ReadyTime);

            var chegada = tempoAtual + tempoTrecho;
            var verticeDestino = grafo.ObterVertice(destinoId);
            if (chegada > verticeDestino.DueDate)
                return Invalida($"Chegada no vértice {destinoId} ({chegada:F2} min) excede a janela máxima ({verticeDestino.DueDate:F2} min).", cargaTotalKg, distanciaTotalKm, chegada - deposito.ReadyTime);

            var saida = chegada;
            if (verticeDestino is Cliente clienteDestino)
            {
                saida = Math.Max(chegada, clienteDestino.ReadyTime) + clienteDestino.ServiceTime;
                pesoRestante -= clienteDestino.DemandKg;
            }

            tempoAtual = saida;
            paradas.Add(new ParadaRota
            {
                NoId = destinoId,
                ChegadaMin = chegada,
                SaidaMin = saida,
                PesoRestanteKg = pesoRestante
            });
        }

        return new ResultadoValidacaoRota
        {
            EhValida = true,
            CargaTotalKg = cargaTotalKg,
            DistanciaTotalKm = distanciaTotalKm,
            TempoTotalMin = tempoAtual - deposito.ReadyTime,
            Paradas = paradas
        };
    }

    private static ResultadoValidacaoRota Invalida(
        string motivo,
        double cargaTotalKg = 0.0,
        double distanciaTotalKm = 0.0,
        double tempoTotalMin = 0.0)
    {
        return new ResultadoValidacaoRota
        {
            EhValida = false,
            MotivoInviabilidade = motivo,
            CargaTotalKg = cargaTotalKg,
            DistanciaTotalKm = distanciaTotalKm,
            TempoTotalMin = tempoTotalMin
        };
    }
}
