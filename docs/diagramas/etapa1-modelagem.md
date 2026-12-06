# Etapa 1 — Modelagem e Planejamento da Solução

**Instituição:** Pontifícia Universidade Católica de Minas Gerais (PUC Minas)  
**Disciplina:** Algoritmos em Grafos — Trabalho Prático 02/2026  
**Tema Escolhido:** Tema 10 — Roteamento e Carga de Veículos em Centros Logísticos  

**Integrantes do Grupo:**
1. Daniel Isaac Veiga Rodrigues
2. Davi Martins Lage
3. Leonardo Mendes Astoni Ferreira
4. Rebeca Nogueira Moreira da Costa
5. Luca Silva Domenici

---

## 1. Descrição do Problema
Centros de distribuição precisam planejar diariamente quais veículos da frota atenderão cada conjunto de clientes e em qual ordem, respeitando simultaneamente:
- **Capacidade de carga** de cada veículo ($Q_k$ em kg);
- **Autonomia máxima** de rodagem ($D_k$ em km);
- **Janelas de tempo** de atendimento em cada cliente ($[e_i, l_i]$) e tempo de descarga ($s_i$);
- **Prioridade** dos pedidos ($p_i \in \{1, 2, 3\}$);
- **Custos operacionais** reais da operação (distância percorrida, tempo do motorista, pedágios e consumo de combustível variável com o peso restante da carga).

Na literatura de Otimização e Teoria dos Grafos, essa formulação corresponde a uma extensão do **CVRPTW** (*Capacitated Vehicle Routing Problem with Time Windows*) com prioridades e custo generalizado sobre uma rede viária direcionada.

---

## 2. Justificativa da Modelagem em Grafos

### 2.1 Definição Formal do Dígrafo $G = (V, A)$
Modelamos a malha logística como um **grafo direcionado e ponderado** (dígrafo) $G = (V, A)$, representado em memória por **Lista de Adjacência** (e acompanhado de seu **grafo transposto** $G^T$ para checagem de retorno):

- **Vértices ($V = \{v_0\} \cup V_c$):**
  - $v_0$: Depósito (Centro Logístico), origem e destino final de todas as rotas ($q_0 = 0$, $s_0 = 0$, janela $[e_0, l_0]$).
  - $v_i \in V_c$: Pontos de entrega com coordenadas $(x_i, y_i)$, demanda $q_i$ (kg), janela $[e_i, l_i]$, tempo de serviço $s_i$ (min) e prioridade $p_i$.
- **Arcos direcionados ($A \subseteq V \times V$):**
  Cada arco $(u, v) \in A$ possui três pesos e metadado de sentido:
  - $d_{uv}$: distância do trecho (km);
  - $t_{uv}$: tempo de deslocamento (min);
  - $\text{pedagio}_{uv}$: tarifa de pedágio (R$);
  - $\text{isOneWay}$: indica se a via é de mão única.

### 2.2 Por que usar malha esparsa $k$-NN direcionada em vez de grafo completo euclidiano?
Em instâncias baseadas em coordenadas $(x, y)$, conectar todos os pares de pontos em um grafo completo euclidiano tornaria o caminho direto entre dois clientes sempre trivial, reduzindo **BFS** e **Dijkstra** a operações redundantes.

Ao construir uma **malha viária esparsa** conectando cada vértice aos seus $k$ vizinhos mais próximos, incorporando **vias de mão única**, **velocidades distintas por via** e **trechos com pedágio**:
1. **BFS no grafo normal e no transposto** torna-se necessária para detectar clientes sem acesso de ida ou sem caminho de retorno ao depósito em $O(V + E)$;
2. **Dijkstra parametrizado** passa a ser indispensável para encontrar caminhos mínimos reais na malha de acordo com o critério escolhido (`Distancia`, `Tempo` ou `CustoOperacional`), evitando trechos mais lentos ou com pedágio quando vantajoso;
3. Torna possível reconstruir o trajeto físico completo (`caminhoCompletoNos`) passando por vértices intermediários da rede viária.

---

## 3. Regras Matemáticas de Viabilidade e Custo

Para uma rota $R_k = (v_0, v_{i_1}, v_{i_2}, \dots, v_{i_m}, v_0)$:
- **Capacidade:** $\sum_{v \in R_k} q_v \le Q_k$
- **Autonomia:** $\sum_{(u,v) \in R_k} d_{uv} \le D_k$
- **Janela de Tempo:** $\tau_v = \max(\tau_u, e_u) + s_u + t_{uv}$, exigindo $\tau_v \le l_v$ para todos os nós, inclusive o retorno em $v_0$.
- **Peso Base de Aresta no Dijkstra (`CustoOperacional`):**
  $$c_{uv} = (d_{uv} \cdot \text{consumoVazio} \cdot \text{precoDiesel}) + \left(\frac{t_{uv}}{60.0} \cdot \text{custoHora}\right) + \text{pedagio}_{uv}$$
  *(Nota de modelagem: o Dijkstra usa o consumo base do veículo vazio para rodar uma única vez por vértice em $O(V(V+E)\log V)$; em seguida, a função `CalcularCustoRota` calcula o combustível real considerando o peso restante $W_{\text{atual}}$ a cada trecho.)*
- **Consumo Dinâmico por Peso Restante (`CalcularCustoRota`):**
  $$\text{Litros}_{uv} = d_{uv} \cdot \left(\text{consumoVazio} + \text{fatorTonKm} \cdot \frac{W_{\text{atual}}}{1000.0}\right)$$

---

## 4. Levantamento de Dados (`backend/data/`)
As instâncias foram derivadas do **Solomon VRPTW Benchmark** (`masud7866/solomon-vrptw-benchmark` no Kaggle) a partir dos arquivos `C101.csv` (clusterizado), `R101.csv` (aleatório) e `RC101.csv` (misto), convertidos para JSON determinístico via `backend/data/generate-datasets.mjs`:
- `solomon-c101-15.json` (`16` nós, `101` arestas)
- `solomon-c101-15-bloqueado.json` (`16` nós, `96` arestas — cliente 15 sem retorno para validar BFS no transposto)
- `solomon-c101-50.json` (`51` nós, `358` arestas)
- `solomon-c101-100.json` (`101` nós, `709` arestas)
- `solomon-r101-50.json` (`51` nós, `345` arestas)
- `solomon-rc101-50.json` (`51` nós, `365` arestas)

---

## 5. Contratos Congelados e Diagramas UML
Os contratos compartilhados foram definidos sem acoplamento de implementação em:
- **Núcleo (`backend/GraphCore`):** `Models/` (`CriterioOtimizacao`, `GrafosModels`, `RoteamentoModels`), `Structures/` (`IGrafoDirecionado`, `IDatasetLoader`) e `Algorithms/` (`IMatrizCaminhos`, `IBfsConectividade`, `IValidadorRota`, `IDijkstraMatriz`, `IVizinhoMaisProximo`, `ICalculadoraCustoRota`, `IBuscaLocal2Opt`, `IPlanejadorRotas`).
- **API (`backend/Api/Dtos`):** `DatasetDtos.cs` e `RoteamentoDtos.cs`.
- **Diagramas UML:** [diagrama-classes.png](./diagrama-classes.png) e [diagrama-sequencia.png](./diagrama-sequencia.png).

---

## 6. Plano de Desenvolvimento e Divisão dos 5 Integrantes
Todos os 5 integrantes implementam diretamente estruturas e algoritmos em grafos em C# puro (`backend/GraphCore`), com commits individuais registrados no Git:

1. **Aluno 1 (Issue #2):** `GrafoDirecionado` (Lista de Adjacência), `ConstruirTransposto()` e `DatasetLoader`.
2. **Aluno 2 (Issue #3):** `BfsConectividade` (ida/volta) e `ValidadorRota` (capacidade, autonomia e janelas).
3. **Aluno 3 (Issue #4):** `DijkstraMatriz` (parametrizado pelos 3 critérios com `PriorityQueue`) + endpoints da Minimal API (com apoio do Aluno 2).
4. **Aluno 4 (Issue #5 e #8):** Heurística construtiva `VizinhoMaisProximo` com prioridade + interface React (`SVG/Canvas 2D`).
5. **Aluno 5 (Issue #6 e #9):** Busca local `2-Opt`, `CalculadoraCustoRota` dinâmica por peso, orquestração com `Stopwatch` e benchmarks comparativos.
6. **Equipe (Issue #10):** Relatório SBC em LaTeX (12–15 páginas), slides (20 min) e vídeo demonstrativo (12–18 min).
