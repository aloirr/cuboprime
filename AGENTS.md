# Cubo Prime

## Fluxo de revisão

Siga o padrão de integração contínua do ecossistema Macuxi para novos projetos. Antes de enviar um lote, valide o código, os testes, os recursos, o banco local e a compilação no próprio ambiente. Aqui o banco de salas usa SQLite local e D1 na versão publicada. O jogo não usa o banco, o ambiente de produção ou as credenciais do ERP e do FDV.

- Prepare um PR de escopo único por responsável, com um commit revisado e o trailer `Agente: <responsável>`. Use uma branch `nuvem/*` e faça squash após as verificações verdes. Preserve o histórico, sem push forçado.
- Faça a revisão independente do código, dos testes e das redundâncias. Para telas, inclua também UX e identidade visual. Aplique [as regras do jogo](Cubo-Prime/AGENTS.md). Registre resultados em português e diferencie simulação de teste em aparelho.
- Antes do push, execute os comandos do [guia](README.md) e do workflow. Resolva falhas localmente. O CI final deve cobrir cada caso exigido uma vez e impedir aprovação se faltar qualquer etapa, inclusive após erro ou cancelamento.
- Compare fila, duração total e etapas lentas de execuções verdes com o mesmo escopo. Meça a primeira execução como referência. Paralelize trabalhos independentes quando houver ganho e mantenha no mesmo grupo os testes com estado compartilhado. Isole banco, diretórios, chaves temporárias, caches e artefatos por ferramenta e grupo. Respeite os recursos e o orçamento. Cancele apenas execuções superadas do mesmo PR.
- Confira o resultado final de `ci-ok` no PR e na principal. Mantenha as revisões, verificações e aprovações de cada projeto. Publicação, migração ou deploy exigem autorização no respectivo escopo. Nunca transfira credenciais entre repositórios.

## Distribuição

O APK assinado fica nas versões do GitHub. Só publique arquivos conferidos pelo verificador oficial. Não inclua fotos originais, histórico de partidas, credenciais, chaves privadas, arquivos de ambiente ou assinaturas de teste. O ramo de distribuição não publica o servidor do jogo. Gere a página de acordo com o [guia de distribuição](pagina/README.md) e publique somente a saída estática validada. O envio de anexos parte de um rascunho vazio e deixa a publicação da versão para uma etapa separada.
