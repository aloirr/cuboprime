# Distribuição pública em 15 de dezembro de 2026

## Origem e escopo

A revisão acompanha a primeira entrega de fontes no GitHub, o APK Android 1.0.2 e a página de download. O pacote de referência está no [relatório Android](2026-12-15-android.md). O APK é universal. A publicação do código não substitui o servidor de partidas nem a assinatura original.

## Resultado local

- O pacote de fontes para uso offline trazia 38 arquivos em `assets/www`, além dos recursos e do cliente que os geram. O repositório guarda as fontes uma vez. A geração em uma pasta temporária dispensa o identificador privado do site. O teste de recompilação encontrou os mesmos 49 arquivos internos fora de `META-INF`, com conteúdo idêntico ao original.
- O instalador oficial passou em `Android/tests/verificar.py --oficial`, inclusive o certificado, o tamanho e a soma. O mesmo comando recusou o pacote assinado com uma chave de teste.
- A página prioriza o navegador no iOS e o instalador no Android. Instruções, uso em família e integridade ficam em seções expansíveis. O compartilhamento usa somente origem e caminho. A galeria aponta para três imagens do jogo e funciona como links sem JavaScript.
- A inspeção do HTML gerado, dos recursos, do CSS e do script passou. Os testes de comportamento usam um ambiente simulado. A inspeção visual das imagens de origem não equivale ao uso da página em um telefone.
- A suíte do jogo passou em 53 casos, o corretor em 63 regras e os 64 caminhos nas duas condições de loja. O conteúdo extraído do APK passou em toque, modo offline, retomada, música e finais no Chromium em modo leve e 3D. Permanece a limitação do WebView dos emuladores descrita no relatório anterior.

## Revisão independente

A revisão encontrou instruções de Android no atalho de ajuda do iOS, uma ação intermediária no link do guia e três telas de uma edição anterior. O atalho agora respeita a plataforma. A galeria usa quadros de Aurélia, da Fênix e de Umbra extraídos no teste do cliente do APK. As instruções de uso sem rede correspondem a **Começar aventura**. A publicação exclui o utilitário antigo de montagem de clipes, que dependia de uma trilha descontinuada.

O verificador compara integralmente a impressão digital do certificado. A montagem recusa recursos residuais e o teste de rotas exige vitória e cobertura dos sete finais com e sem loja.

## Conferência externa

Antes de divulgar uma versão, baixe o APK pelo link público e compare o SHA-256 e a assinatura. Confira a página após a publicação e aponte o domínio pelo provedor responsável pelo DNS. O endereço só está ativo quando resolver em DNS e responder por HTTPS com o certificado válido.
