# Cubo Prime · Jornada Heroica

[**Baixar para Android**](https://cuboprime.macuxifdv.com.br/) · [**Jogar no navegador**](https://cuboprime.macuxifdv.com.br/online/) · [Guia do jogo](Cubo-Prime/README.md)

![Samuel, Gustavo e Alexandre na Feira de Aurélia](pagina/telas/aurelia.jpg)

O Imperador Umbra partiu o Cubo que traz o amanhecer. Em 30 fases, o trio resolve enigmas, combina magias e escolhe entre sete finais. Jogue com dois aliados, reveze no mesmo aparelho ou entre em uma sala com três jogadores.

## Como jogar

- **Android 8 ou superior**. Baixe o instalador pela página oficial. Mantenha o WebView atualizado. A campanha local está incluída.
- **iPhone e iPad**. Abra o jogo e use Compartilhar → Adicionar à Tela de Início.
- **Três aparelhos**. Uma pessoa cria a sala. As outras duas entram com o código. A sala usa internet. Na candidata 1.0.4, cada pessoa pode ligar e desligar o próprio microfone.

## Candidata 1.0.4

O [pacote independente para a VM](servidor/README.md) reúne página, jogo, API de salas e APK com [soma de integridade](distribuicao/Cubo-Prime-1.0.4.apk.sha256). O [pacote da pré-versão](https://github.com/aloirr/cuboprime/releases/tag/v1.0.4) já está no GitHub. A ativação do jogo no novo servidor depende da [migração das salas](TAREFAS.md#cp-002). O áudio foi testado com três clientes locais e fontes sintéticas. A interface foi exercitada no Chromium. A atualização dos dados no WebView ainda precisa de validação em aparelho físico.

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

A [página de distribuição](pagina/README.md) é estática. A saída com APK inclui o instalador assinado e a soma de verificação. O processo de teste não publica binários, não acessa salas reais e usa uma chave descartável.
