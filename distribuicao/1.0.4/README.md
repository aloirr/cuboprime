# Reprodução da entrega 1.0.4

O fluxo manual `cuboprime-vm-104.yml` atende somente ao rascunho 484193267 de `aloirr/cuboprime`. O destino continua sendo a revisão do jogo aprovada no PR #3. O fluxo compila na main e exige o SHA-256 do pacote de VM fixado no manifesto Ed25519 aprovado pelo BAP.

A pasta `assinatura` contém somente os metadados públicos extraídos do APK oficial 1.0.4 com `apksigcopier.do_extract`. Inclui o certificado, assinaturas e a posição do bloco. A chave privada permanece fora do GitHub. Esses dados só validam o conteúdo exato do APK que já foi assinado.

Em um checkout limpo com Node 24.22.3, Python 3 com pip, Ubuntu 24.04 e o [ambiente Android](../../Android/README.md), execute na raiz do repositório.

```sh
(cd Cubo-Prime && npm ci --no-fund --no-audit)
bash distribuicao/1.0.4/reproduzir.sh
node distribuicao/1.0.4/testar.mjs
```

A montagem local usa a chave descartável do teste Android. A reprodução normaliza a data e os identificadores do sistema de arquivos registrados pelo Info-ZIP em classes.dex e substitui apenas as assinaturas de teste pelas públicas originais. Antes de montar a entrega, confere todos os bytes do APK, o alinhamento, os recursos e as assinaturas v2 e v3. Uma divergência interrompe o fluxo. O teste de envio usa um cliente simulado.

Somente o titular na main pode despachar o envio. O fluxo confere que o rascunho está vazio e aponta para a revisão autorizada. Envia apenas `cuboprime-vm.tar.gz`, sem substituir anexos, e exige tamanho e digest corretos na resposta do GitHub. A publicação é uma etapa separada. Se houver interrupção, verificar a lista e a integridade dos anexos antes de uma nova execução. Não substituir arquivos em caso de divergência.
