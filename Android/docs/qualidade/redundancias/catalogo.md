# Catálogo do Cubo Prime para Android

A numeração continua o catálogo do jogo na revisão `8e68a100`, encerrado em RD-0049. Estes registros dizem respeito ao pacote Android. A edição publicada segue com sua interface original.

| Registro | Local e tipo | Evidência | Impacto e prioridade | Proposta | Responsável e resultado |
| --- | --- | --- | --- | --- | --- |
| RD-0050 | Menu, A0 e C | O botão “Tela cheia” aparecia junto do modo imersivo que a janela ativa desde a abertura. | Uma ação sem efeito ocupa o menu. Alta. | Omitir o botão e seu tratamento na compilação móvel. | Android. Corrigido. O teste de toque encontrou zero botões `full` e o comando Voltar abriu o menu. |
| RD-0051 | Distribuição, D e E | `prepareInstalled` solicita o armazenamento de um conjunto de recursos disponível em `assets/www`. | Outra cópia e um aviso sobre download mesmo sem necessidade de conexão. Alta. | Manter os recursos no pacote e retirar o serviço de instalação do navegador. | Android. Corrigido. O verificador não encontrou o instalador web no código. Uma partida com três pessoas no mesmo aparelho começou e foi retomada em teste sem rede. |
| RD-0052 | Início em retrato, C. Defeito de interação | O teste de toque informou que o painel `.start` interceptava o toque em `.homeTools`. | Ajuda, som e introdução podiam ficar inacessíveis em uma tela estreita. Alta. | Manter os três botões na camada superior, sem duplicá-los no menu. | Interface Android. Corrigido. Toques confirmados em 320 × 568, 393 × 852 e 780 × 360. |
| RD-0053 | Recuperação, A0. Defeito de interação | A tela da primeira compilação dizia “Não foi possível abrir a aventura. Tente novamente.” e oferecia só “Tentar novamente”. A segunda tentativa falhou no mesmo componente. | Sem orientação sobre como jogar se o componente parar. Alta. | Manter a tentativa local e oferecer o endereço oficial, com aviso sobre a separação dos dados, em um painel rolável. | Android. Corrigido. A 1.0.1 ofereceu as duas opções depois de o processo de renderização parar no Android 13 virtual. |
| RD-0054 | Inicialização, A0 e E. Defeito de interação | No Android 16 virtual, o processo do aplicativo 1.0.1 foi encerrado duas vezes no mesmo ponto da biblioteca do WebView. A nova abertura do Android chamava o componente de novo, antes de dar uma escolha ao jogador. | Repetição de uma abertura que falhou. Alta. | Registrar uma tentativa recente durante o carregamento e abrir o painel de recuperação após interrupção. | Android. Correção confirmada na 1.0.2. A abertura após a falha mostrou “O jogo fechou durante a abertura” e permitiu escolher a próxima ação. A limitação do componente virtual continua documentada. |

[Relatório da edição 1.0.2](2026-12-15-android.md)

## Distribuição pública

| Registro | Local e tipo | Evidência | Impacto e prioridade | Proposta | Responsável e resultado |
| --- | --- | --- | --- | --- | --- |
| RD-0055 | Exportação, D e E | 38 arquivos prontos do cliente estavam no ZIP ao lado das fontes. | Alto. Duas cópias podem divergir. | Gerar o cliente na montagem. | Integração. Recompilação local com os 49 arquivos internos idênticos fora das assinaturas. |
| RD-0056 | Acesso, A0 e C | No iOS, o link de arquivo abria a mensagem “Não é possível abrir este link em Arquivos”. | Alto. O APK não é instalável no iOS. | Oferecer o navegador em primeiro lugar no iPhone e compartilhar o link da página. | Interface. Ordem, URL HTTPS e cópia manual retestadas em simulação. Pendente a confirmação em iPhone. |
| RD-0057 | Galeria e orientação, A e C | As três capturas anteriores mostravam dez fases. O guia abria as instruções do Android no iOS e o link de ajuda solicitava outro toque para baixar. | Médio. Versão e instruções divergentes. | Usar a versão do APK e uma ação por tarefa. | Interface. Galeria das fases 1 e 30 do cliente atual. Guia do Safari no iOS, download direto no guia do Android e opção de início offline conferidos. |

[Revisão da distribuição](2026-12-15-distribuicao.md)

## Entrega 1.0.4 para a VM

| Registro | Local e tipo | Evidência | Impacto e prioridade | Proposta | Responsável e resultado |
| --- | --- | --- | --- | --- | --- |
| RD-0058 | Distribuição, D e E | A entrega repete no APK e no arquivo da VM os recursos já presentes nas fontes. | Alto. Versionar os dois binários duplicaria quase 138 MB. | Reproduzir a entrega com as assinaturas públicas, reutilizar a montagem do jogo e conferir os hashes. | Cubo Prime. A comparação byte a byte confirmou o APK e o pacote originais em checkout limpo. |
