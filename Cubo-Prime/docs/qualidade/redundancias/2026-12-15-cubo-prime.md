# Revisão da Jornada Heroica em 15/12/2026

Foram revisados início, escolha, sala, convite, cidade, diálogos, desafios, combate, equipamento, vídeo, loja, placar e ajuste de gráficos. A revisão usa os critérios de [.claude](../../../.claude/agents/corretor-redundancias.md) e os achados RD-0001 a RD-0006 do [catálogo](catalogo.md).

## Reteste

- O verificador local percorreu 24 arquivos e passou nas 19 regras. `jscpd` e `knip` não estavam disponíveis. O verificador local cobre os pontos indicados no próprio script. A inspeção visual foi feita separadamente.
- Um toque no próximo morador inicia a caminhada. O diálogo seguinte tem uma ação para continuar. O toque no cristal inicia a caminhada e abre a pergunta. O poder é lançado com um toque, quando disponível.
- A sala com três sessões isoladas foi aberta em 844 × 390, 393 × 852 e 740 × 360. Foram exercitados convite, retomada, duas pistas recebidas nos três navegadores, cristais, combate, vitória em vídeo, loja, nova fase e placar. O encerramento manual dos clientes pode gerar respostas 403 para uma consulta ainda em andamento após saída da vaga. Nenhum erro JavaScript durante a partida.
- As capturas 3D em 1350 × 728 conferiram a primeira visita, o equipamento solar no segundo andar e os três conjuntos no último. A luz orbital e a cor diferenciam os conjuntos. No modo leve, a borda indica o equipamento.
- O vídeo é opcional e o botão de pular fica visível. O motor usa uma versão gráfica conforme o aparelho. As escolhas de conexão são mantidas porque definem como reunir o trio.
- As regras dos encontros, da classificação e da progressão ficam em src/game.js e src/content.js. As perguntas são montadas por src/questions.js. A integridade de sala é verificada em worker/rooms.js. Os testes de regras cobrem heróis humanos e aliados, respostas, economia, reconexão, limite, moradores, tempo e migração.
- A abertura no Safari foi confirmada pelo usuário. Não houve instrumentação no iPhone da família. Os tempos de quadro medidos em renderização por software não indicam desempenho no aparelho.


## Resultado da publicação

Na versão 3, o ensaio do serviço público com três clientes independentes terminou as dez fases. As rodadas foram 5, 5, 6, 7, 8, 8, 9, 9, 10 e 10. As três cópias do estado final coincidiram. Os créditos, as posições e a classificação foram conferidos. A sala de ensaio foi encerrada. O vídeo serviu os 4,29 segundos esperados. A captura vertical em 393 × 852 mostrou o conjunto de Samuel no piso 2 e os três conjuntos no piso 4. O teste autônomo usou o mesmo HTML sem servidor, com sessão de entrada, as duas visitas, o combate inicial, a loja e a fase 2.
