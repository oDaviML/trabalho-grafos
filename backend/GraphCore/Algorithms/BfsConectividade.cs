using GraphCore.Models.Grafo;
using GraphCore.Models.Roteamento;
using GraphCore.Structures;

namespace GraphCore.Algorithms;

public sealed class BfsConectividade
{
    public HashSet<int> CalcularAlcancaveis(IGrafoDirecionado grafo, int origemId)
    {
        ArgumentNullException.ThrowIfNull(grafo);

        var visitados = new HashSet<int>();
        if (!grafo.ContemVertice(origemId))
            return visitados;

        var fila = new Queue<int>();
        visitados.Add(origemId);
        fila.Enqueue(origemId);

        while (fila.Count > 0)
        {
            var atual = fila.Dequeue();
            foreach (var aresta in grafo.ObterVizinhos(atual))
            {
                if (visitados.Add(aresta.To))
                    fila.Enqueue(aresta.To);
            }
        }

        return visitados;
    }

    public ResultadoConectividade FiltrarClientesViaveis(
        IGrafoDirecionado grafo,
        IGrafoDirecionado transposto,
        int depositoId,
        double capacidadeMaxKg)
    {
        ArgumentNullException.ThrowIfNull(grafo);
        ArgumentNullException.ThrowIfNull(transposto);

        var resultado = new ResultadoConectividade();
        var alcancaveisIda = CalcularAlcancaveis(grafo, depositoId);
        var alcancaveisVolta = CalcularAlcancaveis(transposto, depositoId);

        foreach (var vertice in grafo.ObterVertices().OrderBy(v => v.Id))
        {
            if (vertice is not Cliente cliente)
                continue;

            if (!alcancaveisIda.Contains(cliente.Id))
            {
                resultado.NaoAtendidos.Add(new ClienteNaoAtendido
                {
                    ClienteId = cliente.Id,
                    Motivo = "Sem caminho de ida"
                });
                continue;
            }

            if (!alcancaveisVolta.Contains(cliente.Id))
            {
                resultado.NaoAtendidos.Add(new ClienteNaoAtendido
                {
                    ClienteId = cliente.Id,
                    Motivo = "Sem caminho de retorno"
                });
                continue;
            }

            if (cliente.DemandKg > capacidadeMaxKg)
            {
                resultado.NaoAtendidos.Add(new ClienteNaoAtendido
                {
                    ClienteId = cliente.Id,
                    Motivo = "Demanda excede capacidade"
                });
                continue;
            }

            resultado.ClientesValidos.Add(cliente.Id);
        }

        return resultado;
    }
}
