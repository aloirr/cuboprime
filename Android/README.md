# Cubo Prime para Android

A candidata 1.0.4 usa o pacote `br.com.cuboprime.jornada`, com código de versão 5. Os recursos do jogo vêm do diretório `Cubo-Prime` da mesma revisão. A distribuição é um APK universal para instalação direta. O sistema precisa ter Android 8.0 ou mais recente e um Android System WebView com os recursos do Chromium 100 ou mais novo. Recomenda-se atualizar o componente pela Play Store.

## Jogo e dados

A campanha de 30 fases e sete finais já está no instalador. Em **Neste aparelho**, escolha **Com dois aliados** ou **Revezar em três**. Com o aparelho sem rede, o primeiro botão se chama **Começar aventura**. O progresso local fica no armazenamento do aplicativo. Os dados do navegador são separados. Desinstalar o APK ou limpar os dados do aplicativo remove a partida local.

Para jogar em três aparelhos, uma pessoa cria a sala e compartilha o código. Os outros dois entram pelo mesmo código, inclusive pela versão web em outro sistema. A sala depende da conexão e do servidor do Cubo Prime. O aplicativo usa `https://cuboprime.macuxifdv.com.br/api/room`. Publique a atualização depois de ativar e testar essa rota. A referência à origem antiga serve para ler o armazenamento do WebView com a rede bloqueada. Valide a atualização de 1.0.3 em um aparelho com partida salva antes da distribuição. Se a assinatura da instalação for diferente, preserve os dados antes de considerar uma reinstalação.

O Android abre o cliente do jogo com WebView e aceleração gráfica. A distribuição inclui os gráficos, as fontes, a música, a narração e o filme de vitória. O jogo pode usar o modo leve nos aparelhos com limitações de renderização. A rotação mantém a atividade. Voltar fecha o painel aberto, encerra a introdução ou abre o menu de partida. Na tela inicial, Voltar manda o aplicativo para segundo plano. O app pede ao cliente que guarde a partida ao perder o foco.

## Compilar o APK

Use Linux com Node.js 24, JDK 21, SDK oficial do Android com `platforms;android-36` e `build-tools;36.0.0`, Bash, zip, unzip, OpenSSL e Python 3. Defina `ANDROID_HOME` conforme a sua instalação.

O jogo em [Cubo-Prime](../Cubo-Prime) é a origem dos recursos locais. O empacotador trabalha em uma pasta temporária, cria o ícone e gera `app/src/main/assets/www`. Execute-o novamente depois de alterar o jogo. O processo para se o código de origem deixar de aceitar os ajustes do Android.

Na raiz do repositório, para uma **compilação independente de teste**:

```sh
(cd Cubo-Prime && npm ci)
cd Android
node tools/empacotar.mjs ../Cubo-Prime
export ANDROID_HOME="$HOME/Android/Sdk"
export CUBO_CHAVES="$HOME/.cubo-prime-teste"
bash montar.sh --nova-chave
python3 tests/verificar.py dist/Cubo-Prime-1.0.4.apk
```

Guarde a chave e a senha fora do projeto. Em compilações seguintes use `bash montar.sh` com a mesma pasta privada. Uma chave de teste não atualiza o APK distribuído. A publicação de uma atualização exige a chave original e um incremento de `versionCode` e `versionName` no manifesto. O diretório de saída pode ser definido em `CUBO_SAIDA`.

Para conferir um instalador oficial já baixado, execute `python3 tests/verificar.py /caminho/Cubo-Prime-1.0.4.apk --oficial` depois de preparar os recursos. A opção exige o SHA-256 do arquivo e do certificado registrados em [distribuicao](../distribuicao).

## Testar o cliente

Os testes de tela usam Playwright e Chromium. Se o Chromium já estiver instalado, aponte `CHROMIUM` para ele. Outra opção é executar `(cd ../Cubo-Prime && npx playwright install chromium)`. Os testes abaixo usam os arquivos extraídos do próprio instalador. As capturas ficam em `qa/`.

```sh
export NODE_PATH="$(cd ../Cubo-Prime/node_modules && pwd)"
export CUBO_JOGO="$(cd ../Cubo-Prime && pwd)"
mkdir -p qa/conteudo
unzip -oq dist/Cubo-Prime-1.0.4.apk 'assets/www/*' -d qa/conteudo
export CUBO_WWW="$PWD/qa/conteudo/assets/www"
node tests/voz.cjs --controle
node tests/thathyany.cjs
node tests/sem-rede.cjs
node tests/toque.cjs
node tests/cinema.cjs
node tests/cinema.cjs --3d
```

O ensaio de cinema prepara o último golpe das fases 1 e 30. O comando de cinema sem argumentos roda em Anime 2D e a opção `--3d` habilita o renderizador 3D com SwiftShader no navegador de teste. O teste de sala é opcional e separado porque interage com o servidor público. O comando `node tests/sala.cjs --sala-temporaria` usa três clientes do pacote com armazenamentos isolados, confere a retomada da vaga e encerra a sala. Os testes em Chromium complementam a instalação em Android e a avaliação em um celular físico.

## Verificar os arquivos no Android

O teste a seguir requer o APK do jogo já instalado em um emulador Android descartável. Defina `ANDROID_SERIAL` com o identificador do emulador em `adb devices`. O verificador temporário é um aplicativo de teste separado, assinado com uma chave descartável, sem permissão de rede. Lê os arquivos públicos com a implementação de leitura usada no jogo e verifica imagens, intervalos de mídia e metadados. Os dados das partidas são privados. Não distribua o verificador junto com o instalador.

```sh
bash tests/dispositivo/compilar.sh
adb install -t qa/recurso-qa.apk
adb shell am instrument -w br.com.cuboprime.conferir/br.com.cuboprime.jornada.Prova
adb uninstall br.com.cuboprime.conferir
```

A saída deve conter `resultado=OK`. Esse teste usa as APIs de mídia do Android e independe do carregamento do WebView.

## Conexões e compatibilidade

O aplicativo usa internet, configuração de áudio e microfone opcional. A permissão de captura é solicitada somente ao ligar a voz na sala. Somente a origem HTTPS empacotada pode solicitar captura de áudio. A câmera não é autorizada. O leitor interno serve os recursos empacotados no endereço HTTPS do jogo. O WebView acessa a API de sala via POST para `/api/room` da mesma origem. O WebRTC troca áudio diretamente com os participantes, com descoberta via STUN da Cloudflare. A validação de certificados permanece a cargo do sistema. O leitor nega outros caminhos e protocolos e não expõe uma ponte Java à página. Os MP3 e o MP4 ficam sem compactação adicional para permitir leitura de intervalos. A lista de licenças está em `app/src/main/assets/www/licencas.txt`.

Se o WebView parar, o aplicativo mostra uma escolha entre tentar novamente e abrir o site com o navegador instalado. O segundo botão abre o endereço público após um toque explícito, sem incluir o código da sala nem dados da partida.

O aplicativo registra a hora da tentativa de abertura em uma preferência privada. Se o processo inteiro morrer antes de mostrar uma página e a próxima abertura acontecer em menos de 15 minutos, o app apresenta esse painel antes de criar outro WebView. O registro é apagado ao concluir a abertura, ao mostrar um erro ou ao sair normalmente. Se a abertura levar mais de 25 segundos depois de o componente iniciar, o painel oferece ajuda enquanto o carregamento continua. A tela do jogo assume o lugar do painel quando estiver pronta.

Consulte a [revisão de qualidade](docs/qualidade/redundancias/2026-12-15-android.md) para ver os ensaios efetuados e os limites de cada ambiente.
