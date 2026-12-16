# Cubo Prime na macuxi-bap

O código de `aloirr/cuboprime` pertence a `gerente-projeto-cuboprime`. O destino é somente `cuboprime.macuxifdv.com.br`. Antes de executar qualquer etapa, confira o [registro da migração](../TAREFAS.md#cp-002) e a [entrega já publicada](../TAREFAS.md#cp-001).

## Operações do BAP

O [procedimento do BAP](https://github.com/aloirr/bapcentral/blob/main/.github/lightsail/cuboprime.md) distingue `cuboprime-preparar`, `cuboprime-importar` e `cuboprime-implantar`. Confira a main e o histórico de cada operação e retome somente a etapa pendente. Para alterações de infraestrutura, encaminhe a lacuna ao gerente de projetos do BAP. Preserve a revisão aprovada, o manifesto assinado, a procedência e o SHA-256 do pacote. A assinatura do APK cobre apenas o instalador.

Usar PR próprio do BAP, Guardião, CI verde e aprovação nominal da revisão por Alexandre. A operação depende de autorização separada. O fluxo da main do BAP usa OIDC em sa-east-1. Se houver SSH autorizado, limitar ao IP temporário /32 do executor e comprovar o fechamento mesmo em caso de falha. Manter as credenciais dentro de cada projeto. Não usar as operações de Arturo nem a atualização geral do BAP.

## Ensaio em ambiente isolado

Use os comandos abaixo somente para uma nova montagem ou um reteste justificado. Na raiz do repositório, use Node 24, dependências instaladas, cliente Android preparado e APK oficial conferido conforme o [guia](../Android/README.md).

```bash
export CUBO_APK="$PWD/Android/dist/Cubo-Prime-1.0.4.apk"
python3 Android/tests/verificar.py "$CUBO_APK" --oficial
bash servidor/pacote.sh
(cd servidor/dist && sha256sum -c cuboprime-vm.tar.gz.sha256)
destino="$(mktemp -d)"
tar -xzf servidor/dist/cuboprime-vm.tar.gz -C "$destino"
node servidor/testar.mjs "$destino"
```

O teste usa salas sintéticas. O serviço inicia com `node servidor/servidor.mjs` dentro do pacote extraído. Defina `CUBO_DB` como caminho absoluto de um arquivo SQLite fora da pasta pública. O processo exige banco existente, íntegro e com as colunas esperadas. O pacote inclui todos os arquivos de execução e dispensa npm no servidor.

## Migração com preservação de partidas

1. Conferir capacidade, porta disponível, configuração atual, conta de serviço isolada, o diretório privado `/var/lib/cuboprime` e a cópia protegida do banco. Manter a aplicação somente para leitura. Usar Node 24 e `PORT=3286` em loopback se disponível. Bloquear o acesso aos arquivos dos demais projetos. Configurar o proxy apenas no host do Cubo Prime, com HTTPS, limites de requisição, sem registrar corpos ou identificadores das salas.
2. Validar em homologação a página, o vídeo, o instalador, o microfone com três aparelhos, a atualização do WebView e a retomada das partidas. O serviço responde em `/healthz`. Conferir o certificado para o nome definitivo antes do corte.
3. Combinar uma pausa de escritas na origem, inclusive para APKs antigos. Obter uma exportação consistente e completa de `trio_rooms`, em uma lista JSON com `code`, `revision`, `expires` e `data` original como texto. Confirmar contagem independente na origem e SHA-256 na exportação. A leitura prévia do conector mostrou oito salas, com três valores truncados. Recontar no corte. Se faltar qualquer sala ou campo, suspender a migração. Manter os dados em armazenamento restrito, fora de Git, do pacote e dos logs.
4. Na VM, usar `cuboprime-importar`, que já chama o importador do pacote. O comando `node servidor/importar.mjs "$EXPORTACAO" "$DIRETORIO_NOVO" "$TOTAL" "$SHA256"` serve para ensaio isolado. O destino deve ser novo. A rotina confere estrutura, duplicatas, transação, integridade e releitura dos registros. Usar o arquivo `salas.sqlite` somente após sucesso. Conferir contagem e revisões com a origem pausada. Parar em caso de divergência.
5. Após o aceite da importação e na janela autorizada, usar `cuboprime-implantar` para a primeira instalação. Se já houver instalação, conferir o estado antes de qualquer nova ação. Validar processo, saúde, HTTPS, página, APK e retomada antes de trocar o DNS ou liberar escritas.
6. Guardar a configuração DNS original e um ponto de retorno. Alterar apenas o endereço do host Cubo Prime para a entrada aprovada pelo BAP. Aguardar a propagação, considerar o TTL de 300 segundos e testar externamente TLS, página, `/online/`, `/api/room`, áudio, vídeo e download com validação do APK. Evitar dois bancos recebendo gravações. Em caso de falha, interromper escritas, reconciliar alterações e restaurar a configuração anterior.
7. Orientar a atualização dos clientes que dependem da API anterior. Confirmar o funcionamento da nova versão e o período de transição. Depois remover a associação antiga, retirar as publicações anteriores e limpar apenas os registros de validação comprovadamente exclusivos do Cubo Prime.
