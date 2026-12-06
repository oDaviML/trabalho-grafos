# Trabalho Prático — Algoritmos em Grafos (02/2026)

**Pontifícia Universidade Católica de Minas Gerais (PUC Minas)**  
**Disciplina:** Algoritmos em Grafos — 02/2026  

---

## Tema Escolhido

**Tema 10 — Roteamento e Carga de Veículos em Centros Logísticos**

> Criação de uma ferramenta computacional para planejamento de rotas logísticas a partir de centros de distribuição, considerando restrições de **tempo**, **distância**, **prioridade** e **capacidade de carga** dos veículos, por meio da modelagem, implementação e análise de algoritmos em grafos.

---

## Integrantes do Grupo

| Nº | Integrante |
| :---: | :--- |
| 1 | Daniel Isaac Veiga Rodrigues |
| 2 | Davi Martins Lage |
| 3 | Leonardo Mendes Astoni Ferreira |
| 4 | Rebeca Nogueira Moreira da Costa |
| 5 | Luca Silva Domenici |

> **Regra de Participação:** Todos os cinco integrantes devem participar obrigatoriamente do desenvolvimento do núcleo em Algoritmos em Grafos (estruturas, algoritmos, análise e validação), com histórico de commits individuais registrado no Git.

---

## Sobre o Trabalho Prático

### Objetivo
Desenvolver uma solução computacional completa para resolver o problema aplicado de roteamento e carga de veículos em centros logísticos, contemplando:
1. Definição formal e implementação própria da estrutura do grafo em **C#**;
2. Implementação dos algoritmos em grafos compatíveis com o problema (**sem uso de bibliotecas prontas para criação/processamento do grafo**, como NetworkX, salvo eventual comparação de performance);
3. Construção de uma interface gráfica interativa para visualização e uso da ferramenta;
4. Demonstração da correção da solução, análise assintótica de complexidade, avaliação experimental dos resultados e discussão de limitações;
5. Elaboração do relatório técnico em **LaTeX** no template oficial da **SBC**.

### Etapas de Desenvolvimento
- **Etapa 1 — Modelagem e Planejamento da Solução:** escolha do tema, definição formal do problema, levantamento de dados (formato JSON / bases como Kaggle), modelagem do grafo e elaboração de diagramas UML.
- **Etapa 2 — Desenvolvimento da Ferramenta:** implementação das estruturas e algoritmos em grafos em C# (`backend/GraphCore`), exposição via Minimal API (`backend/Api`), construção da interface web (`frontend/`) e execução de testes com bases de dados.
- **Etapa 3 — Apresentação e Relatório Final:**
  - **Relatório Técnico:** entre **12 e 15 páginas** em LaTeX (template oficial da SBC), detalhando contextualização, modelagem, diagramas, algoritmos, complexidade, resultados, telas e divisão de responsabilidades do grupo.
  - **Apresentação Presencial:** **20 minutos** com slides e participação de todos os integrantes.
  - **Vídeo de Demonstração:** entre **12 e 18 minutos** focado no funcionamento do sistema e explicação das funcionalidades desenvolvidas por cada aluno.
  - **Entrega:** repositório Git com commits individuais e arquivo `.zip` no Canvas contendo código-fonte, fonte `.tex` e PDF compilado.

---

## Arquitetura do Monorepo

```text
trabalho-grafos/
├── backend/
│   ├── TrabalhoGrafos.sln
│   ├── GraphCore/          # Class Library (.NET 8) para estruturas e algoritmos em grafos puros em C#
│   │   ├── Structures/
│   │   └── Algorithms/
│   ├── Api/                # ASP.NET Core Minimal API (.NET 8) integrada ao GraphCore
│   │   ├── Endpoints/
│   │   ├── Services/
│   │   └── Dtos/
│   └── data/               # Datasets JSON gerados a partir do Solomon VRPTW (C101, R101, RC101)
├── frontend/               # Interface Web em React + Vite + TypeScript + TanStack Router + shadcn/ui
│   └── src/
│       ├── routes/
│       ├── components/ui/
│       └── lib/
├── docs/                   # Documentação acadêmica e artefatos de entrega
│   ├── diagramas/          # Diagramas UML e de modelagem (Etapa 1)
│   ├── latex/              # Relatório técnico em LaTeX no padrão SBC
│   ├── pdfs/               # PDFs compilados do relatório
│   └── Makefile
└── README.md
```

### Stack Tecnológica
- **Núcleo de Grafos e API:** C# (.NET 8), Class Library `GraphCore` + ASP.NET Core Minimal API (`Api`).
- **Entrada de Dados:** arquivos JSON armazenados em `backend/data/`.
- **Frontend:** React, TypeScript, Vite, TanStack Router, Tailwind CSS v4 e shadcn/ui (`npm`).
- **Documentação:** LaTeX com template SBC (`pdflatex` / `bibtex` ou Overleaf).

---

## Como Executar o Projeto

### 1. Backend (ASP.NET Core Minimal API — .NET 8)
```bash
dotnet build backend/TrabalhoGrafos.sln
dotnet run --project backend/Api/Api.csproj
```
A API sobe por padrão em `http://localhost:5080` (endpoint inicial de verificação: `GET /api/health`).

### 2. Frontend (React + Vite + TanStack Router)
```bash
cd frontend
npm install
npm run dev
```
A interface web fica disponível em `http://localhost:5173` com proxy configurado de `/api` para `http://localhost:5080`.

### 3. Relatório LaTeX (Padrão SBC)
```bash
make -C docs pdf
```
O PDF compilado é gerado em `docs/pdfs/relatorio-sbc.pdf`. Para limpar arquivos temporários de compilação:
```bash
make -C docs clean
```
