# Roteiro de Apresentação e Conteúdo dos Slides (20 min)

**Trabalho Prático de Algoritmos em Grafos (02/2026) - PUC Minas**
**Tema 10: Roteamento e Carga de Veículos em Centros Logísticos**
**Arquivos gerados no DeckCraft:**
- `docs/apresentacao/tema10-grafos.deckcraft` (editável nativo no DeckCraft, com notas do apresentador em cada slide)
- `docs/apresentacao/tema10-grafos.pptx` (PowerPoint editável)
- `docs/apresentacao/tema10-grafos.pdf` (PDF de segurança para projeção)

---

## Divisão de tempo (15 slides, 20 minutos)

| Tempo | Integrante | Slides | O que apresenta |
| :--- | :--- | :---: | :--- |
| 0:00 a 4:00 | **Davi Martins Lage** | 1 a 4 | Capa, roteiro, o problema real e a modelagem em dígrafo ponderado |
| 4:00 a 7:00 | **Daniel Isaac Veiga Rodrigues** | 5 e 6 | Lista de adjacência, bases Solomon, grafo transposto e mini-execução da BFS |
| 7:00 a 10:30 | **Leonardo Mendes Astoni Ferreira** | 7, 8 e 9 | Visão geral em 3 etapas, mini-execução do Dijkstra e tempo em escala |
| 10:30 a 14:00 | **Luca Silva Domenici** | 10 e 11 | Mini-execução do Vizinho Mais Próximo + validador e interface real |
| 14:00 a 17:30 | **Rebeca Nogueira Moreira da Costa** | 12 e 13 | Mini-execução do consumo dinâmico + 2-Opt, trade-off de tempo e frota |
| 17:30 a 20:00 | **Davi / Grupo** | 14 e 15 | Conclusão, limitações, próximos passos, referências e perguntas |

---

## Guia rápido slide a slide (também salvo nas notas do apresentador)

1. **Slide 1 - Capa (Davi, 0:00 a 0:30):** Apresentar o tema e destacar que toda a estrutura do grafo e os algoritmos foram escritos do zero em C#, integrados a uma interface interativa.
2. **Slide 2 - Roteiro (Davi, 0:30 a 1:15):** Mostrar rapidamente os 5 blocos para a banca acompanhar a divisão entre os cinco integrantes.
3. **Slide 3 - Entregas urbanas exigem mais do que menor distância (Davi, 1:15 a 2:30):** Explicar os 3 grupos de regras (ruas de mão única/velocidade/pedágio, clientes com janela/prioridade/peso e caminhão com capacidade/autonomia/diesel variável).
4. **Slide 4 - Modelamos a cidade como um dígrafo ponderado (Davi, 2:30 a 4:00):** Apontar o diagrama do dígrafo à direita e mostrar como o mesmo grafo atende Distância, Tempo e Custo apenas trocando o peso lido nas arestas. Passar a palavra para o Daniel.
5. **Slide 5 - Lista de adjacência economiza memória na malha esparsa (Daniel, 4:00 a 5:20):** Justificar lista de adjacência (`O(V + A)`) frente à matriz (`O(V²)`) para cerca de 7 ruas por nó e apresentar os 6 cenários Solomon na tela.
6. **Slide 6 - Duas BFS com grafo transposto filtram clientes sem retorno (Daniel, 5:20 a 7:00):** Percorrer a mini-execução no grafo à direita: na ida em `G` o cliente `#15` é alcançado, mas no transposto `Gᵀ` a seta sai dele e a BFS de volta para no nó `1`. Assim o `#15` é isolado antes do roteamento em `O(V + A)`. Passar para o Leonardo.
7. **Slide 7 - O planejamento das rotas acontece em três etapas (Leonardo, 7:00 a 7:45):** Situar o encadeamento `Dijkstra -> Vizinho Mais Próximo -> Custo Real e 2-Opt`.
8. **Slide 8 - O Dijkstra encontra o menor caminho para o critério escolhido (Leonardo, 7:45 a 9:15):** Explicar a mini-execução à direita no critério Tempo: a aresta direta `v0 -> C` leva 12 min, mas ao abrir `A` (4 min) o relaxamento acha `4 + 5 = 9 min`, atualiza `pred[C] = A` e descarta `(12, C)` depois.
9. **Slide 9 - O Dijkstra concentra o tempo, mas roda em menos de 60 ms (Leonardo, 9:15 a 10:30):** Conectar a teoria `O(N(V + A) log V)` ao gráfico: 68% a 84,5% do tempo fica no Dijkstra, dobrar de 50 para 100 nós cresce `4,24×`, mas tudo termina em `59,3 ms`. Passar para o Luca.
10. **Slide 10 - O Vizinho Mais Próximo equilibra urgência e custo com validação (Luca, 10:30 a 12:15):** Percorrer a mini-execução: o cliente B está mais perto (10 km, P3), mas o cliente A (15 km, P1) ganha no escore `6,0` contra `6,7` com `wp = 0,5`. Depois o `ValidadorRota` simula carga, prazo, autonomia e volta a `v0` em `O(k)`.
11. **Slide 11 - A interface permite conferir rotas, carga e bloqueios na prática (Luca, 12:15 a 14:00):** Mostrar o mapa vetorial (mão única, pedágios, zoom e filtro por veículo) e a tabela de paradas do Veículo 1 (peso caindo de `1.200 kg` até `0 kg` no depósito). Passar para a Rebeca.
12. **Slide 12 - O consumo varia com o peso e o 2-Opt elimina desvios na rota (Rebeca, 14:00 a 15:45):** Explicar a mini-execução: a rota inicial `v0 -> A -> C -> B -> v0` tem cruzamento e deixa os `500 kg` para o final. Inverter `(C, B)` para `(B, C)` remove o cruzamento, alivia o peso antes e passa pelo `ValidadorRota`.
13. **Slide 13 - O 2-Opt reduz tempo quando há folga e a frota define o alcance (Rebeca, 15:45 a 17:30):** Destacar os `-14,0 min` em `rc101-50` mesmo andando `+1,05 km` por ruas mais rápidas, explicar por que `c101` e `r101` ficam em `0%` (janelas apertadas) e mostrar que subir a frota de 10 para 15 ou 23 veículos atinge `100%`. Passar para o Davi.
14. **Slide 14 - O que entregamos e onde o modelo pode evoluir (Davi, 17:30 a 19:00):** Fechar com o resumo do que foi construído, as três limitações conhecidas (Dijkstra com veículo vazio, 2-Opt intra-rota e frota homogênea) e as evoluções futuras (Relocate, Cross-Exchange, Busca Tabu e trânsito variável).
15. **Slide 15 - Referências (Todos, 19:00 a 20:00):** Deixar as referências projetadas, agradecer à turma e ao professor e abrir espaço para perguntas.
