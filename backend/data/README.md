# Datasets de Entrada (`backend/data`)

Bases de dados preparadas a partir do **Solomon VRPTW Benchmark** (Kaggle: `masud7866/solomon-vrptw-benchmark`) para o **Tema 10 — Roteamento e Carga de Veículos em Centros Logísticos**.

## Arquivos Disponíveis

| Arquivo | Origem | Nós (Depósito + Clientes) | Arestas Direcionadas | Finalidade |
| :--- | :--- | :---: | :---: | :--- |
| `solomon-c101-15.json` | `C101.csv` | 16 (1 + 15) | 101 | Instância pequena para testes rápidos, debug e validação manual |
| `solomon-c101-15-bloqueado.json` | `C101.csv` | 16 (1 + 15) | 96 | Caso de teste com cliente nº 15 sem caminho de retorno (valida BFS no grafo transposto) |
| `solomon-c101-50.json` | `C101.csv` | 51 (1 + 50) | 358 | Instância média clusterizada (padrão C) |
| `solomon-c101-100.json` | `C101.csv` | 101 (1 + 100) | 709 | Instância completa C101 (100 clientes) |
| `solomon-r101-50.json` | `R101.csv` | 51 (1 + 50) | 345 | Instância média com distribuição aleatória (padrão R) |
| `solomon-rc101-50.json` | `RC101.csv` | 51 (1 + 50) | 365 | Instância média mista — clusterizada + aleatória (padrão RC) |

## Regras de Conversão (`generate-datasets.mjs`)
- Os CSVs originais estão preservados em `raw/` (`C101.csv`, `R101.csv`, `RC101.csv`).
- O registro `CUST NO. = 1` (`DEMAND = 0`) do CSV foi mapeado para `depot.id = 0` e os clientes subsequentes receberam IDs `1..N`.
- `demandKg` corresponde à coluna `DEMAND * 10` (com `vehicleCapacityKg = 2000` kg, mantendo a proporção original do benchmark Solomon de capacidade 200).
- `priority` (`1` = alta, `2` = média, `3` = normal) é derivada de forma determinística pela folga da janela de tempo.
- `edges` forma uma malha viária esparsa ($k$-NN direcionada, $k=5$ para 15 clientes e $k=6$ para 50/100 clientes) com vias de mão única (`isOneWay`), velocidades distintas e pedágios (`tollCostReais`).

Para regenerar os JSONs:
```bash
node backend/data/generate-datasets.mjs
```
