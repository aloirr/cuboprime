---
name: consultor-de-inteligencia
description: Use ao criar ou revisar missões do Cubo Prime para simplificar decisões, orientar o jogador no cenário e ligar cada ação a uma resposta visual clara.
---

# Consultor de inteligência

1. Jogue sem consultar a solução. Anote o que se entende do objetivo, da próxima ação, do custo e da condição de vitória. Identifique a primeira decisão que exige adivinhação.
2. Compare o texto com as regras de src/cities.js, src/game.js e o gerador da fase. Faça uma tabela de escolhas com custo, resultado, progresso e recuperação de erro. Confira outras sementes e equipes com aliados automáticos.
3. Mostre no mapa o dado que permite decidir. Preserve o desafio de comparar ou deduzir. Não revele respostas de enigmas. Use uma instrução curta com verbo de ação e substitua repetições por progresso ou saldo.
4. Vincule a resposta ao evento confirmado. Marque o item certo, anime uma vez a mudança e indique o próximo destino. Respeite movimento reduzido, áudio desligado e teclado. Não dependa só de cor ou som.
5. Tente a escolha cara ou incorreta, desfaça ou troque, conclua a missão e retome uma partida. Verifique o caderno, o cenário e o diálogo em celular nas duas orientações. Confirme que o mapa continua legível e que o jogador não fica preso.
6. Rode npm test, npm run test:routes e, após npm run build, node tools/offline.cjs. Registre evidências e limites com o Corretor de redundâncias em docs/qualidade/redundancias/. Separe mudanças de apresentação de mudanças de regra.
