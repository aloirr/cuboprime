# Cubo Prime na macuxi-bap

Proposta para o gerente de projetos do BAP. O código pertence a `aloirr/cuboprime`, sob responsabilidade de `gerente-projeto-cuboprime`. O destino solicitado é somente o host `cuboprime.macuxifdv.com.br`. O pacote foi testado localmente. A mudança de produção continua pendente.

## Operação mínima no BAP

O gerente `gerente-projetos` de `aloirr/bapcentral` precisa incluir a operação dedicada `cuboprime-implantar` em `bap-vm.yml`, na validação de `conferir.sh` e na rotina de execução da VM. Restringir a origem a uma versão aprovada do Cubo Prime com revisão completa, manifesto assinado, procedência verificável e soma do pacote. A soma SHA-256 permite conferir integridade. A assinatura de distribuição do APK cobre apenas o instalador.

Usar PR próprio do BAP, Guardião, CI verde e aprovação nominal da revisão por Alexandre. A operação depende de autorização separada. O fluxo da main do BAP usa OIDC em sa-east-1. Se houver SSH autorizado, limitar ao IP temporário /32 do executor e comprovar o fechamento mesmo em caso de falha. Manter as credenciais dentro de cada projeto. Não usar as operações de Arturo nem a atualização geral do BAP.

## Ensaio em ambiente isolado

Com Node 24, dependências instaladas, cliente Android preparado e APK oficial conferido conforme o [guia](../Android/README.md), execute na raiz do repositório.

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

1. Conferir capacidade, porta disponível e configuração atual. Criar usuário de serviço isolado, aplicação somente leitura, dados privados em `/var/lib/cuboprime` e cópia protegida do banco. Usar Node 24 e `PORT=3286` em loopback se disponível. Bloquear o acesso aos arquivos dos demais projetos. Configurar o proxy apenas no host do Cubo Prime, com HTTPS, limites de requisição, sem registrar corpos ou identificadores das salas.
2. Validar em homologação a página, o vídeo, o instalador, o microfone com três aparelhos, a atualização do WebView e a retomada das partidas. O serviço responde em `/healthz`. Conferir o certificado para o nome definitivo antes do corte.
3. Combinar uma pausa de escritas na origem, inclusive para APKs antigos. Obter uma exportação consistente e completa de `trio_rooms`, em uma lista JSON com `code`, `revision`, `expires` e `data` original como texto. Confirmar contagem independente na origem e SHA-256 na exportação. A leitura prévia do conector mostrou oito salas, com três valores truncados. Recontar no corte. Se faltar qualquer sala ou campo, suspender a migração. Manter os dados em armazenamento restrito, fora de Git, do pacote e dos logs.
4. Rodar no pacote `node servidor/importar.mjs "$EXPORTACAO" "$DIRETORIO_NOVO" "$TOTAL" "$SHA256"`. O destino deve ser novo. A rotina confere estrutura, duplicatas, transação, integridade e releitura dos registros. Usar o arquivo `salas.sqlite` somente após sucesso. Conferir revisões e testar retomada antes de liberar escritas.
5. Guardar a configuração DNS original e um ponto de retorno. Alterar apenas o endereço do host Cubo Prime para a entrada aprovada pelo BAP. Aguardar a propagação, considerar o TTL de 300 segundos e testar externamente TLS, página, `/online/`, `/api/room`, áudio, vídeo e download com validação do APK. Evitar dois bancos recebendo gravações. Em caso de falha, interromper escritas, reconciliar alterações e restaurar a configuração anterior.
6. Orientar a atualização dos clientes que dependem da API anterior. Confirmar o funcionamento da nova versão e o período de transição. Depois remover a associação antiga, retirar as publicações anteriores e limpar apenas os registros de validação comprovadamente exclusivos do Cubo Prime.
