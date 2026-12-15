# Revisão de 15/12/2026 · Exploração, chegadas e turnos

## Escopo

Jornada Heroica, abertura narrada, transições de cidade, movimento, investigação, ativação dos cristais, luta, premiação, retomada e sala cooperativa. A revisão usa a adaptação local do corretor. Os achados de RD-0007 a RD-0012 estão no [catálogo](catalogo.md).

## Reteste

- **A0, A e B**. A tela inicial oferece a abertura novamente. O caderno guarda mapa e pistas. Perto de cada pessoa, o botão de interação só inicia a conversa. Na luta, os controles aparecem para quem decide. Durante a execução, o nome, o retrato ou a coroa e uma linha de preparação identificam a ação. A barra de vida do oponente e os controles voltam após o golpe.
- **C**. Capturas do próprio motor WebGL na horizontal e em 393 × 852. Revisão de Dália, Anselmo e Estela, do zoom e dos quadros de lançamento e impacto. Na horizontal, o título fica à esquerda da cabeça. A câmera acompanha a Fênix no ar e o giro da Medusa preserva a posição dela. A extensão da ponte elimina a borda inferior no retrato.
- **D**. O servidor e o cliente local chamam `advanceCombat`. Cada ação possui identificador e tempos de início, impacto e término. `canAct` verifica a vez e o estado da animação. As cores e durações vêm de `src/magic.js`. Áreas de ataque e posições são copiadas da partida no lançamento. A retomada ignora eventos anteriores. O modo leve usa uma única imagem dos dez modelos.
- **E**. Um laço desenha jogo e cenas e para com a aba oculta. Os três jogadores compartilham o progresso, mas cada aparelho tem seu próprio controle de áudio e das cenas. O MP4 de vitória continua com uma única origem.
- **F**. Testes de regras, integração de sala com SQLite e tela cobrem aspectos diferentes. As rotas automáticas de ensaio estão em `tools/` e ficam fora do cliente. O verificador local concluiu 31 verificações. `knip` e `jscpd` não estavam instalados.

## Evidências reproduzíveis

| Ensaio | Resultado |
|---|---|
| `node test/towns.test.mjs` | Oito casos. Solução dos seis roteiros com 160 sementes, acessos, erros recuperáveis, falas e migração |
| `node test/game.test.mjs` | Sete casos. Dez fases com seis composições de equipe, fila, loja, migração, vagas, duplicação de comandos e consultas simultâneas |
| `node test/powers.test.mjs` | Quatro casos. Quinze poderes, dez chefes, segunda forma de Umbra, vitórias e derrotas após o fim do golpe |
| `npm run build` e `node tools/offline.cjs` | Seis percursos com entradas de teclado e direcional em 393 × 852 e 844 × 390. Rodada completa após cada investigação |
| `node tools/capture.mjs offline spells foes` | Gesto e efeito no WebGL para cada entrada. Retestes específicos em retrato e paisagem depois dos ajustes |

O serviço gerenciado de prévia recusou a escuta na porta local. As verificações de tela usaram o artefato autônomo e os testes de sala usaram o manipulador real sobre uma base temporária. Não houve ensaio em um iPhone físico.

## Complemento de toque

A revisão adicional RD-0013 e RD-0014 usa `node test/joystick.test.mjs` e `node tools/touch.cjs`. O verificador local agora conclui 34 verificações. A zona central absorve tremores. A resposta aumenta até a velocidade máxima sem acelerar a diagonal. O jogo encerra o gesto ao levantar o dedo, perder o contato, girar o aparelho ou abrir uma cena. O comportamento e o tamanho do controle ficam limitados ao navegador local.

A reprodução por toque em Chromium passou em 844 × 390, 393 × 852, 740 × 360, 375 × 667, 320 × 568, 568 × 320, 430 × 932, 1024 × 768, 812 × 300 e 360 × 640. O roteiro testa o mapa e a última fase com cinco poderes. O ensaio inclui multitoque, interrupção, arrasto fora da base, direção fixa, passos curtos, velocidade plena, troca de posição, rotação e gravação das preferências.

No endereço público, três contextos de navegador independentes confirmaram o mesmo golpe na primeira rodada, a recepção, o caderno após reentrada, a comemoração, o placar e a transição à fase 2. Na desmontagem desse ensaio automatizado, uma consulta em segundo plano recebeu 403 depois da liberação da vaga. Em ensaio separado com WebGL, a retomada, os quatro atores, a abertura da segunda rodada e a saída pelo menu ocorreram sem falha de rede nem de desenho.

## Atalho de celular

Em RD-0015 o cliente passa a declarar o nome curto Cubo Prime e um prisma opaco sobre fundo azul. O Safari pode criar o atalho com seu próprio menu de compartilhamento. O manifesto começa em `/`, sem incluir sala ou credenciais. Nenhum recurso extra do atalho é necessário no HTML autônomo. Depois da compilação, `node tools/shortcut.mjs` conferiu os três PNGs, o título e o endereço diretamente no servidor compilado. O verificador de redundâncias manteve as 34 regras aprovadas. Não houve ensaio de instalação em iPhone físico.

O alerta de SSL da captura ocorreu sobre o aplicativo do ChatGPT. O HTTPS do jogo respondeu 200 pelo caminho de rede disponível nesta máquina, que usa um intermediário. O teste não identifica o certificado recebido pelo aparelho do jogador. O atalho é uma conveniência, sem mudanças na validação de segurança. A orientação é interromper o acesso se o navegador também mostrar um alerta.
