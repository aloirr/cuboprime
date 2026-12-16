# Registros de trabalho do Cubo Prime

Consulte a [regra de retomada](AGENTS.md#regra-fixa-de-trabalho-sem-repetição). Cada seção abaixo é o registro de uma tarefa já iniciada. Para a própria regra, **CP-004**, consulte a descrição do [PR da branch de trabalho](https://github.com/aloirr/cuboprime/pulls?q=is%3Apr+head%3Anuvem%2Ftrabalho-sem-repeticao). O estado do PR e os controles do GitHub complementam a descrição.

<a name="cp-001"></a>

## CP-001 — Entrega da versão 1.0.4

**16/12/2026 · gerente-projeto-cuboprime · GitHub Releases · Entrega concluída**

- **Implementação e revisão.** Jogo no [PR #3](https://github.com/aloirr/cuboprime/pull/3), commit `19dab728`. Reprodução e envio no [PR #4](https://github.com/aloirr/cuboprime/pull/4), commit `a211b3f6`. Ambos integrados. Revisões independentes concluídas. CI do [PR](https://github.com/aloirr/cuboprime/actions/runs/49768275502) e da [main](https://github.com/aloirr/cuboprime/actions/runs/49768450916) aprovado.
- **Publicação.** [Pré-versão v1.0.4](https://github.com/aloirr/cuboprime/releases/tag/v1.0.4), ID 484193267. [Envio 49768639059](https://github.com/aloirr/cuboprime/actions/runs/49768639059) aprovado. Anexo 889780817, `cuboprime-vm.tar.gz`, 99.098.305 bytes. O APK assinado está dentro do pacote.
- **Evidência.** Download conferido pelo manifesto Ed25519 e pelo [SHA-256 de referência](distribuicao/1.0.4/entrega.sha256). Assinaturas Android v2 e v3, vídeo parcial, partida com três clientes e restauração após reinício passaram em ambiente local.
- **Aceite e próxima ação.** O titular autorizou a publicação. A validação em uso segue em [CP-003](#cp-003). Reutilizar o anexo verificado em [CP-002](#cp-002). Não gerar nem enviar outra cópia para retomar a migração.

<a name="cp-002"></a>

## CP-002 — Migração das salas e do domínio

**16/12/2026 · gerente de projetos do BAP na infraestrutura e gerente do Cubo Prime nos dados · macuxi-bap · Aguardando rota HTTPS**

- **Implementação e revisão.** [BAP #386](https://github.com/aloirr/bapcentral/pull/386), `ab480f0a`, e [BAP #387](https://github.com/aloirr/bapcentral/pull/387), `a97eefe3`, integrados após revisão. Os modos de preparação, importação e instalação já existem. A [preparação 49759534344](https://github.com/aloirr/bapcentral/actions/runs/49759534344) terminou com sucesso e duas confirmações de fechamento do SSH. Preservar a conta, o runtime e a chave de migração da VM.
- **Testes.** A simulação transferiu oito salas fictícias e recusou truncamento e contagem divergente. O ensaio local de HTTPS preservou cinco rotas e testou duas novas. Nenhum desses testes comprova a migração das salas reais.
- **Publicação e aceite.** Só a preparação da VM foi confirmada. A versão 1.0.4 ainda não foi ativada nesse destino. A página pública oferece 1.0.3. O endereço [online](https://cuboprime.macuxifdv.com.br/online/) respondeu HTTP 200 com TLS válido na origem atual. Aceite do novo destino pendente.
- **Bloqueio e próxima ação.** Falta uma operação própria do BAP para o host HTTPS do jogo. Propor a alteração mínima ao gerente do BAP, com verificação das demais rotas e recuo. Só prosseguir com a janela e as aprovações pertinentes. Seguir o [guia de migração](servidor/README.md), recontar as salas na origem pausada, conferir a importação e a instalação, validar o destino e a atualização dos clientes. Preservar a origem até confirmar a troca do DNS e a retomada das partidas. A retirada do Sites fica para depois do aceite técnico.

<a name="cp-003"></a>

## CP-003 — Validação nos aparelhos e distribuição do Android

**16/12/2026 · gerente-projeto-cuboprime · Android, iPhone e navegador · Validação em aparelho pendente**

- **Implementação e revisão.** A versão do jogo revisada em `19dab728` inclui a API de salas e o controle de voz. [CI da revisão](https://github.com/aloirr/cuboprime/actions/runs/49705391473) aprovado. O [teste de voz](Cubo-Prime/docs/qualidade/redundancias/2026-12-16-servidor.md) usou áudio sintético com três clientes e reconexão. Os testes em Chromium cobriram os sete finais e 36 batalhas.
- **Publicação.** A entrega do servidor consta em CP-001. Na página de download, a substituição do APK depende da validação da nova API e da atualização do WebView. O aplicativo atual não deve ser desinstalado para esse ensaio.
- **Validação pelo usuário e próxima ação.** Sem aceite registrado. Com a rota de homologação disponível, validar em aparelho físico a atualização de 1.0.3 para 1.0.4 com progresso salvo, a retomada e o microfone em três aparelhos e o acesso a `/online/` pelo Chrome no iPhone. Registrar o resultado e o aceite antes de considerar a tarefa concluída. Distribuição ao público depende de autorização própria.
