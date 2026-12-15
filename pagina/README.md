# Distribuição do Cubo Prime

O endereço escolhido é `https://cuboprime.macuxifdv.com.br/`. A página é independente do servidor de salas e das aplicações comerciais. A hospedagem precisa do vínculo do domínio, do registro DNS indicado pelo provedor e de um certificado TLS válido.

1. Compile com `node pagina/gerar.mjs` e teste com `node --test pagina/testes.mjs` na raiz. O gerador usa o manifesto Android, os dados de [distribuição](../distribuicao) e a arte do próprio jogo. As três imagens da galeria são capturas reais.
2. Confira o APK assinado com a opção `--oficial` do [verificador](../Android/README.md). Publique a versão `vX.Y.Z` no GitHub com o APK e sua soma. Confira uma cópia baixada via HTTPS antes de divulgar a nova página.
3. Envie o conteúdo de `pagina/dist/` à raiz do site estático. Não envie o repositório completo, dados do servidor, arquivos de assinatura ou configurações do ERP e do FDV.
4. Confira o link de instalação, a opção de jogar no navegador e o HTTPS do domínio público. O compartilhamento usa o endereço visitado e descarta os parâmetros do link.

Para uma nova versão, atualize o manifesto e os arquivos correspondentes em `distribuicao/`, incluindo a impressão digital pública do certificado. Mantenha a chave privada original fora deste repositório. A assinatura do APK de teste não serve para atualizar o aplicativo oficial.
