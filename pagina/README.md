# Distribuição do Cubo Prime

A [página pública](https://baixar-cuboprime.sweetpesto.chatgpt.site/) independe do servidor de salas e das aplicações comerciais. O domínio solicitado, `cuboprime.macuxifdv.com.br`, requer confirmação dos registros DNS e HTTPS no provedor.

## Preparar a página

Na raiz do repositório com Node.js 24 e o cliente Android preparado, confira o APK original conforme o [guia Android](../Android/README.md) e gere a distribuição.

```sh
export CUBO_APK=/caminho/Cubo-Prime-1.0.2.apk
python3 Android/tests/verificar.py "$CUBO_APK" --oficial
node pagina/gerar.mjs
node --test --test-isolation=none pagina/testes.mjs distribuicao/testes.mjs
```

- Com `CUBO_APK`, publique somente `pagina/com-apk/dist/`. O botão baixa o arquivo local da página. O gerador recusa um tamanho ou SHA-256 diferente da versão oficial. A soma fica ao lado do instalador.
- Sem `CUBO_APK`, a saída leve em `pagina/dist/` aponta para os anexos da versão correspondente no GitHub. Use-a somente onde esses anexos já estiverem públicos.
- As três imagens da galeria são capturas do cliente de 30 fases. O compartilhamento descarta os parâmetros do endereço visitado. A página não precisa de login ou configuração do ERP e do FDV.

## Anexar ao GitHub

O fluxo manual **Anexar APK conferido** atende à distribuição com o APK na própria página. Antes de executá-lo, faça a validação local, confira o CI da revisão integrada e confirme que o download HTTPS funciona sem login.

1. Crie um rascunho de versão com a tag `vX.Y.Z` correspondente ao manifesto e o SHA completo da revisão de `main` como destino.
2. Em Actions, execute o fluxo na branch `main` informando o ID numérico desse rascunho. O fluxo baixa a cópia do site público sem credenciais, compara tamanho e SHA-256 e anexa o APK e sua soma. Usa apenas a autorização temporária do repositório para os anexos. Um destino divergente, uma versão já publicada ou qualquer anexo preexistente interrompe o envio.
3. O fluxo mantém a versão em rascunho. Confira os dois anexos antes de publicar. Em caso de falha parcial, inspecione a versão antes de qualquer ação. Após a publicação, confira a cópia baixada do GitHub com a opção `--oficial`.

Para uma nova versão, atualize o manifesto e os arquivos de [distribuição](../distribuicao), incluindo a impressão digital pública do certificado. Mantenha a chave privada original fora do repositório. A assinatura de teste não atualiza o aplicativo oficial.
