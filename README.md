# Cubo Prime · Jornada Heroica

[**Baixar para Android**](https://baixar-cuboprime.sweetpesto.chatgpt.site/) · [**Jogar no navegador**](https://cubo-prime.sweetpesto.chatgpt.site/) · [Guia do jogo](Cubo-Prime/README.md)

![Samuel, Gustavo e Alexandre na Feira de Aurélia](pagina/telas/aurelia.jpg)

O Imperador Umbra partiu o Cubo que traz o amanhecer. Em 30 fases, o trio resolve enigmas, combina magias e escolhe entre sete finais. Jogue com dois aliados, reveze no mesmo aparelho ou entre em uma sala com três jogadores.

## Como jogar

- **Android 8 ou superior**. Instale o [APK 1.0.2](https://github.com/aloirr/cuboprime/releases/tag/v1.0.2) de 24,1 MB com o WebView atualizado. A campanha local está incluída. O instalador usa a assinatura original. O arquivo de [integridade](distribuicao/Cubo-Prime-1.0.2.apk.sha256) permite conferir o download.
- **iPhone e iPad**. Abra o jogo no Safari e use Compartilhar → Adicionar à Tela de Início.
- **Três aparelhos**. Uma pessoa cria a sala. As outras duas entram com o código. A sala usa internet.

A instalação e a assinatura foram verificadas no Android virtual. O WebView dos emuladores falhou antes do menu. As partidas foram verificadas com o conteúdo do APK no Chromium, sem confirmação em aparelho físico.

## Executar localmente

Use Node.js 24. A partir da raiz:

```sh
cd Cubo-Prime
npm ci
npm run build
npm run dev
```

Abra [localhost na porta 3000](http://127.0.0.1:3000). O servidor cria um SQLite local. Para usar uma sala em produção é necessário o servidor do jogo. O guia [Android](Android/README.md) mostra como empacotar o cliente e validar uma instalação.

## Conferir a entrega

Com as dependências do jogo instaladas, na raiz:

```sh
(cd Cubo-Prime && npm test && npm run test:routes && node tools/corretor-redundancias.cjs)
node pagina/gerar.mjs
node --test --test-isolation=none pagina/testes.mjs distribuicao/testes.mjs
node scripts/verificar.mjs
```

O teste de interface usa Chromium e o jogo compilado. Em Linux, execute `(cd Cubo-Prime && npm run test:ui)`. A verificação adicional de assinatura e recursos é descrita no [guia do Android](Android/README.md).

A [página de distribuição](pagina/README.md) é estática. A página pública serve o instalador assinado e permite comparar sua soma com a versão do GitHub. O processo de teste não publica binários, não acessa salas reais e usa uma chave descartável.
