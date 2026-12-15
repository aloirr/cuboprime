# Cubo Prime · revisão da Jornada Heroica

15 de dezembro de 2026 · versão pública 8 e expansão de 30 fases

A revisão seguiu o [corretor local](../../../.claude/agents/corretor-redundancias.md), [adaptado dos projetos Macuxi ERP e FDV](origem.md). Os achados RD-0025 a RD-0042 estão no [catálogo](catalogo.md). As páginas abaixo registram testes de software e partidas controladas. Não medem a preferência ou o desempenho de jogadores reais.

## O que mais afetava as decisões

| Situação observada na versão 8 | Mudança e reteste |
|---|---|
| A mesma equipe mudava de vencedor ao trocar o líder. Ganhar mais rápido podia dar menos pontos. | A abertura das 30 batalhas se reparte em 10 por herói com o trio completo. A pontuação de combate usa médias por fase. Mudar apenas o líder não alterou o placar em nenhum dos 200 grupos de três partidas. |
| Em parte das partidas, Gustavo jogava depois do contra-ataque. | Do segundo encontro em diante, o paladino pode agir antes da resposta. Na amostra de referência, isso ocorreu nas 8.400 respostas. A barreira de 20 impediu o dano no teste de Nix. |
| A quarta compra de Fôlego podia cobrar 14 créditos por zero segundos. | A loja calcula o ganho real, inclusive o último de 0,15 s. O limite de 0,85 s bloqueia a cobrança inútil para os três heróis. |
| A história terminava no placar, e a fala sobre o tempo não se resolvia. | O primeiro castelo abre duas novas partes. Seis escolhas ligam as três cidades ao destino de Alba e Umbra. O álbum mantém as consequências completas e a cena mostra o essencial. |

## A expansão em tela

As fases de decisão são 10, 13, 17, 20, 23 e 26. A maioria define o próximo distrito. Só pessoas votam. Com dois votos opostos, vale o do líder. O jogo aproveita as três cidades, a arquitetura do castelo e dez famílias de modelos 3D. Cada pessoa enfrenta 30 chefes em uma campanha. Há 36 encontros possíveis contando as seis alternativas. As versões novas têm nomes, golpes, cores, regras e formas próprias. Alguns movimentos e cenários reaparecem.

- **História.** As seis escolhas têm arte própria. O texto longo fica no mapa, as pistas extras ficam no caderno e os epílogos completos ficam no álbum. Nenhum final exige ganhar o placar.
- **Efeitos.** Os sinais aparecem no caminho como árvore, relógio e veleiro. Os golpes especiais trazem recortes ilustrados do herói e os impactos usam luz e partículas. O sistema respeita a preferência por movimento reduzido. A festa do trio continua usando um vídeo comum de vitória.
- **Aprendizado.** Há um cristal por herói e três temas por fase. Foram testados 18 mil enunciados gerados, cobrindo 100 sementes, duas situações de álbum, 30 fases e três heróis. Cada questão mostrou três alternativas distintas e tinha dica e explicação. Isso verifica a estrutura, não substitui a revisão pedagógica.
- **Retorno.** A fase 10 concluída na edição anterior abre a recompensa, sem conceder créditos de novo. No fim da expansão, o líder pode restaurar a ficha do momento de cada votação. O álbum pertence à partida. A sala online expira após sete dias sem alterações e se encerra quando sai o último participante.

## Rotas e finais

As 64 sequências foram concluídas com e sem compras, em 128 campanhas por regras simuladas. Em cada luta vencida ocorreu exatamente uma transformação. A segunda forma recuperou metade da vida máxima da tentativa, arredondada ao inteiro mais próximo. O teste percorreu também todos os finais no mesmo álbum, a repetição de um deles e a nova campanha.

<details>
<summary>Distribuição dos sete desfechos, com pistas de solução</summary>

Quatro sinais iguais levam a um dos três finais de uma só afinidade, com quatro caminhos para cada um. Se nenhum chegar a quatro, a dupla mais representada define um dos três finais combinados, com 14 caminhos cada. Dez sequências equilibradas levam ao final secreto. A soma é 64. O jogo decide pelos seis sinais juntos ao final da fase 30.

</details>

## Como foi medido o placar

Base de comparação `2c0f3595bb2953053f568212a01a4e58aa37dc0f`. A amostra limita as duas versões às primeiras dez fases. Para cada estratégia, 100 sementes multiplicativas foram repetidas com três líderes, mantendo os mesmos critérios e os mesmos participantes. A referência usa a sugestão de poderes, desvia das áreas marcadas, responde certo e não compra. A estratégia variada pode errar a primeira tentativa em 15% das questões e testar uma técnica disponível em 15% dos turnos. Ela compra Poder até quatro vezes. Os percentuais são parâmetros do ensaio.

| Observação em 300 campanhas por estratégia | Versão 8 | Expansão |
|---|---:|---:|
| Líder em primeiro sozinho, estratégia de referência | 300 | 0 |
| Empates na referência | 0 | 300 |
| Líder em primeiro sozinho, estratégia variada | 254 | 99 |
| Empates na estratégia variada | 4 | 3 |
| Grupos em que a troca do líder alterou o placar, estratégia variada | 100 de 100 | 0 de 100 |

Nas campanhas variadas, Gustavo venceu sozinho em 96, Alexandre em 120 e Samuel em 81. Empates recebem a mesma posição. O teste indica independência de quem criou a sala. O equilíbrio entre classes ainda depende das escolhas em jogo.

O placar soma 100, 80 ou 65 por cristal, 6 por participação útil na investigação, uma vez por fase e herói, e 60 a 110 pela vitória. Os 50 pontos variáveis usam a proporção de esquivas e o efeito por ação, incluindo cura, proteção, recuperação de MP e dano contra lacaios. Créditos da loja não compram pontos.

## Verificações

| Camada | Evidência do reteste |
|---|---|
| Regras e persistência | 39 testes com Node 24. Incluem votação, desempate, clique atrasado, vaga liberada, repetição, álbum e migração. |
| Redundância | 59 regras do corretor em 47 arquivos JS. jscpd 4.3.0 não encontrou clones em 51 fontes JS e CSS, com mínimo de 5 linhas e 50 tokens, modo mild. Knip 5.88.1 retornou listas vazias de arquivos e problemas. A leitura manual cobriu os itens A0 a F. |
| Caminhada e toque | 29 percursos de cidade até o primeiro turno, sendo seis originais e 23 variações novas. Direcional e combate avaliados em dez dimensões, com telas de 320 × 568 a 1.024 × 768 e paisagem de 812 × 300. |
| Combate | 36 encontros preparados em Chromium. Segunda forma, tempo da resposta, recuo e uma trilha em ciclo de 96 s com velocidade de 1,12 na transformação. O teste de som em duas vitórias passou de duas fanfarras para uma. |
| Interface | Testes em Chromium e WebKit com estados preparados. As seis decisões receberam 18 votos no modo de revezamento. As telas incluíram os sete finais, confirmação de retorno e nova campanha. O WebGL foi inspecionado em Chromium com renderização por software. |
| Sala | Worker local e SQLite em memória, dois contextos Chromium e um WebKit. O trio completou a primeira luta. Um ensaio separado retomou uma partida antiga, repetiu a conexão durante o voto, confirmou maioria, golpe final, mesmo desfecho e retorno a outra rota. As fases intermediárias desse ensaio usaram estados preparados. |
| Entrega | Instalação limpa e compilação reproduzível. Os relatórios e as ferramentas de teste não fazem parte do arquivo do servidor. |

A verificação em WebKit Linux e as dimensões emuladas não medem o desempenho de um iPhone físico. O aviso de certificado do navegador integrado não foi reproduzido aqui. O Safari foi o acesso que a família confirmou.

## Próximas melhorias sugeridas

1. Acompanhar uma sessão da família para observar em quais pistas o grupo precisa de ajuda e se a duração das lutas funciona para todos.
2. Dar silhuetas próprias aos adversários que ainda compartilham a mesma família de modelos e variar a coreografia da vitória.
3. Medir taxa de quadros e aquecimento em um iPhone durante uma sequência longa com sombras e partículas.

Os comandos de reprodução ficam no [guia do projeto](../../../README.md).
