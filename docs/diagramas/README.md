# Diagramas UML e Artefatos da Etapa 1 (`docs/diagramas`)

Esta pasta reúne os diagramas UML e o documento de modelagem da **Etapa 1** do Trabalho Prático de Algoritmos em Grafos (PUC Minas — 02/2026), referente ao **Tema 10: Roteamento e Carga de Veículos em Centros Logísticos**.

## Arquivos Disponíveis

- [etapa1-modelagem.md](./etapa1-modelagem.md) — Documento completo da Etapa 1 (descrição do problema, justificativa da modelagem em grafos e plano de desenvolvimento).
- [diagrama-classes.dot](./diagrama-classes.dot) | [diagrama-classes.svg](./diagrama-classes.svg) | [diagrama-classes.png](./diagrama-classes.png) — Diagrama de Classes UML do módulo `GraphCore`.
- [diagrama-sequencia.dot](./diagrama-sequencia.dot) | [diagrama-sequencia.svg](./diagrama-sequencia.svg) | [diagrama-sequencia.png](./diagrama-sequencia.png) — Fluxo ponta a ponta da execução do pipeline (`Frontend → Minimal API → GraphCore`).

---

## Diagrama de Classes (Mermaid)

```mermaid
classDiagram
    class DatasetLogistico {
        +string Id
        +string Name
        +string Source
        +double VehicleCapacityKg
        +Deposito Depot
        +List~Cliente~ Customers
        +List~ArestaViaria~ Edges
    }
    class Vertice {
        <<abstract>>
        +int Id
        +double X
        +double Y
        +double ReadyTime
        +double DueDate
    }
    class Deposito
    class Cliente {
        +double DemandKg
        +double ServiceTime
        +int Priority
    }
    class ArestaViaria {
        +int From
        +int To
        +double DistanceKm
        +double TravelTimeMinutes
        +double TollCostReais
        +bool IsOneWay
    }
    class CriterioOtimizacao {
        <<enumeration>>
        Distancia
        Tempo
        CustoOperacional
    }
    class IGrafoDirecionado {
        <<interface>>
        +int QuantidadeVertices
        +int QuantidadeArestas
        +AdicionarVertice(Vertice)
        +AdicionarAresta(ArestaViaria)
        +ObterVizinhos(int id)
        +ObterVertice(int id)
        +ConstruirTransposto()
    }
    class IDatasetLoader {
        <<interface>>
        +ListarDatasetsDisponiveis(string)
        +Carregar(string)
        +ConstruirGrafo(DatasetLogistico)
    }
    class IMatrizCaminhos {
        <<interface>>
        +ExisteCaminho(int, int)
        +ObterDistanciaKm(int, int)
        +ObterTempoMin(int, int)
        +ObterPedagioReais(int, int)
        +ObterCaminho(int, int)
    }
    class IBfsConectividade {
        <<interface>>
        +CalcularAlcancaveis(IGrafoDirecionado, int)
        +FiltrarClientesViaveis(...)
    }
    class IValidadorRota {
        <<interface>>
        +Validar(...)
    }
    class IDijkstraMatriz {
        <<interface>>
        +ConstruirMatriz(...)
    }
    class IVizinhoMaisProximo {
        <<interface>>
        +ConstruirSolucao(...)
    }
    class ICalculadoraCustoRota {
        <<interface>>
        +Calcular(...)
    }
    class IBuscaLocal2Opt {
        <<interface>>
        +Aplicar2Opt(...)
    }
    class IPlanejadorRotas {
        <<interface>>
        +Executar(...)
    }

    Vertice <|-- Deposito
    Vertice <|-- Cliente
    DatasetLogistico *-- Deposito
    DatasetLogistico *-- Cliente
    DatasetLogistico *-- ArestaViaria
    IDatasetLoader ..> DatasetLogistico
    IDatasetLoader ..> IGrafoDirecionado
    IGrafoDirecionado o-- Vertice
    IGrafoDirecionado o-- ArestaViaria
    IBfsConectividade ..> IGrafoDirecionado
    IValidadorRota ..> IMatrizCaminhos
    IDijkstraMatriz ..> IGrafoDirecionado
    IDijkstraMatriz ..> IMatrizCaminhos
    IDijkstraMatriz ..> CriterioOtimizacao
    IVizinhoMaisProximo ..> IMatrizCaminhos
    IVizinhoMaisProximo ..> IValidadorRota
    IBuscaLocal2Opt ..> IValidadorRota
    IBuscaLocal2Opt ..> ICalculadoraCustoRota
    IPlanejadorRotas ..> IBfsConectividade
    IPlanejadorRotas ..> IDijkstraMatriz
    IPlanejadorRotas ..> IVizinhoMaisProximo
    IPlanejadorRotas ..> IBuscaLocal2Opt
```

---

## Diagrama de Sequência Ponta a Ponta (Mermaid)

```mermaid
sequenceDiagram
    actor Usuario as Usuário (React + Vite)
    participant Api as Minimal API (.NET 8)
    participant Planejador as IPlanejadorRotas
    participant Loader as IDatasetLoader / IGrafoDirecionado
    participant BFS as IBfsConectividade
    participant Dijkstra as IDijkstraMatriz
    participant VMP as IVizinhoMaisProximo
    participant TwoOpt as IBuscaLocal2Opt

    Usuario->>Api: POST /api/rotas/otimizar (datasetId, criterio, frota)
    Api->>Planejador: Executar(dataset, criterio, frota, pesoPrioridade)
    Planejador->>Loader: ConstruirGrafo(dataset) + ConstruirTransposto()
    Planejador->>BFS: FiltrarClientesViaveis(grafo, transposto, depositoId, capacidadeMaxKg)
    BFS-->>Planejador: ClientesValidos + NaoAtendidos
    Planejador->>Dijkstra: ConstruirMatriz(grafo, nosRelevantes, criterio, frota)
    Dijkstra-->>Planejador: MatrizCaminhos (dist, tempo, pedagio, caminho)
    Planejador->>VMP: ConstruirSolucao(grafo, clientesValidos, matriz, frota, criterio, pesoPrioridade)
    VMP-->>Planejador: SolucaoInicial (snapshot Antes2Opt)
    Planejador->>TwoOpt: Aplicar2Opt(rotasIniciais, grafo, matriz, frota, criterio, pesoPrioridade)
    TwoOpt-->>Planejador: Rotas refinadas (Depois2Opt)
    Planejador-->>Api: ResultadoOtimizacao (rotas, comparativo, naoAtendidos, tempoMs)
    Api-->>Usuario: 200 OK JSON (renderiza SVG/Canvas e métricas)
```
