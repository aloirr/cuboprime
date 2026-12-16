# Cubo Prime

## Regra fixa de trabalho sem repetição

Vale para toda tarefa, inclusive as que já estavam abertas. Aplica-se também a quem retoma o trabalho após uma interrupção.

1. **Retome pelo registro.** No início e após cada compactação, leia primeiro a última atualização da tarefa. Consulte [TAREFAS.md](TAREFAS.md) e o registro indicado ali. Se ainda não houver registro, procure a tarefa por objetivo, versão e destino nos PRs e nas issues antes de abrir um. Confira o código local, as mudanças não enviadas, a main, os recados, os PRs, a versão de fato disponível em cada canal e as execuções em fila ou em andamento. Compare os commits e os resultados com o registro. Uma tarefa aberta pode conter entregas concluídas.
2. **Defina o que falta.** Confira espaço, ferramentas, dependências e acesso antes de agir. Identifique responsável, repositório, destino e autorizações. Verifique se outra pessoa, branch ou execução já cobre o mesmo escopo. Aproveite a entrega verificada, acompanhe a execução válida e trabalhe somente na lacuna. Se dois registros cobrirem a mesma tarefa, mantenha um como referência, aponte o outro para ele e preserve o histórico e as execuções válidas.
3. **Planeje os controles da revisão.** Execute localmente uma vez cada controle aplicável. Distribua em paralelo as verificações e as revisões independentes, com responsáveis e escopos definidos. Um revisor pode conferir evidência válida sem repetir a suíte do autor. Só repita por mudança relevante, falha comprovada, evidência inválida ou exigência do projeto. Registre o motivo, o que foi afetado e o resultado da nova verificação. Preserve os testes obrigatórios, o Guardião, o CI final e as aprovações. Não use Actions para tentativa e erro.
4. **Atualize um único registro por tarefa** após cada avanço ou bloqueio. Use a descrição da issue ou do PR escolhido, ou uma seção de TAREFAS.md. Nos demais locais, use links. Mantenha ID, responsável, destino, data, commit, IDs de PRs, execuções e artefatos, controles com resultados e evidências, pendências, bloqueios e próxima ação. Registre separadamente implementação, revisão, publicação por canal e validação pelo usuário. Só marque o aceite com confirmação do usuário. Nunca inclua segredos, dados das salas ou links de acesso temporário.
5. **Informe o resultado** em linguagem simples, com o que já foi feito, o que falta, prazo ou dependências e economia estimada com a base de cálculo. Não atribua economia financeira sem dados de custo.

A regra complementa os controles abaixo. Retomar uma tarefa não amplia a autorização para merge, publicação, custos, cancelamentos ou exclusões.

## Fluxo de revisão

Siga o padrão de integração contínua do ecossistema Macuxi para novos projetos. Antes de enviar um lote, valide o código, os testes, os recursos, o banco local e a compilação no próprio ambiente. Aqui o banco de salas usa SQLite local e D1 na versão publicada. O jogo não usa o banco, o ambiente de produção ou as credenciais do ERP e do FDV.

- Prepare um PR de escopo único por responsável, com um commit revisado e o trailer `Agente: <responsável>`. Use uma branch `nuvem/*` e faça squash após as verificações verdes. Preserve o histórico, sem push forçado.
- Faça a revisão independente do código, dos testes e das redundâncias. Para telas, inclua também UX e identidade visual. Aplique [as regras do jogo](Cubo-Prime/AGENTS.md). Registre resultados em português e diferencie simulação de teste em aparelho.
- Antes do push, execute os comandos do [guia](README.md) e do workflow. Resolva falhas localmente. O CI final deve cobrir cada caso exigido uma vez e impedir aprovação se faltar qualquer etapa, inclusive após erro ou cancelamento.
- Compare fila, duração total e etapas lentas de execuções verdes com o mesmo escopo. Meça a primeira execução como referência. Paralelize trabalhos independentes quando houver ganho e mantenha no mesmo grupo os testes com estado compartilhado. Isole banco, diretórios, chaves temporárias, caches e artefatos por ferramenta e grupo. Respeite os recursos e o orçamento. Cancele apenas execuções superadas do mesmo PR.
- Confira o resultado final de `ci-ok` no PR e na principal. Mantenha as revisões, verificações e aprovações de cada projeto. Publicação, migração ou deploy exigem autorização no respectivo escopo. Nunca transfira credenciais entre repositórios.

## Distribuição

O APK assinado fica nas versões do GitHub. Só publique arquivos conferidos pelo verificador oficial. Não inclua fotos originais, histórico de partidas, credenciais, chaves privadas, arquivos de ambiente ou assinaturas de teste. O ramo de distribuição não publica o servidor do jogo. Gere a página de acordo com o [guia de distribuição](pagina/README.md) e publique somente a saída estática validada. O envio de anexos parte de um rascunho vazio e deixa a publicação da versão para uma etapa separada.
