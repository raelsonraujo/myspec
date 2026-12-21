---
name: myspec-prescrever
description: Cria ou revisa uma especificação testável de alteração de código em minhas-specs/specs. Use para definir escopo, escrever critérios de aceitação ou conciliar specs propostas e ativas com as demais specs do projeto.
---

# Myspec Prescrever

Transforme uma solicitação de mudança em um contrato enxuto e testável para implementação e QA.

## Portões de orientações e ciclo de vida

1. Leia toda regra em `minhas-specs/praticas-de-codigo/`, `minhas-specs/orientacoes-gerais/` e `minhas-specs/arquitetura/` (rode `myspec regra -f`). Trate documentos aplicáveis com `Status: Aprovado` como obrigatórios; exponha conflitos com instruções de maior prioridade.
2. Leia `minhas-specs/specs/manifesto.json` antes de criar ou revisar specs. Se estiver ausente ou inconsistente, reconcilie via `{{skill:myspec-configurar}}` primeiro.
3. Nunca revise uma spec `finalizada` ou `descartada`, sua árvore, inspeções ou entrada de conclusão. Qualquer mudança que possa impactar uma spec finalizada — inclusive correção ou refatoração que preserve critérios — exige nova spec numerada; retomar o assunto de uma spec descartada também exige nova spec.
4. Para cada spec criada, acrescente `{"identificador":"<pasta>","situacao":"proposta","inspecaoDeConclusao":null}` ao `manifesto.json` na mesma tarefa (relendo antes de gravar e preservando demais entradas e campos). Revisar spec `proposta` ou `ativa` preserva sua situação.
5. Descarte uma spec `proposta` somente quando o desenvolvedor decidir explicitamente que ela não será implementada: use `myspec <id> descartar` (ou altere apenas essa entrada para `"situacao":"descartada"`, com `inspecaoDeConclusao: null`), mantendo a pasta e o `spec.md`. Spec `ativa` não é descartada; o desenvolvedor decide antes o que fazer com a implementação iniciada.

## Specs no estado atual

Escreva toda spec `proposta` ou `ativa` como descrição autônoma e no estado atual do trabalho exigido:
- Descreva apenas o comportamento exigido agora. Ao revisar, remova contexto, escopo, suposições e critérios obsoletos e não deixe comparações ("antes", "agora", "em vez de", "passou a") no corpo.
- Preserve os IDs de CA ao revisar: reescreva CAs mantidos no estado atual e remova os descartados sem renumerar ou reutilizar seus IDs.
- Registre contexto de revisões anteriores ou de outra spec alterada por esta apenas em uma seção opcional final `## Histórico de revisões` (data, o que mudou, motivo concreto e nome da pasta). Omita quando desnecessária; o corpo deve se sustentar sem ela.
- Specs finalizadas e descartadas ficam congeladas e nunca são reescritas.

## Revisão entre specs

Antes de criar ou revisar qualquer spec, use o manifesto reconciliado para considerar todas as demais, inclusive as que estão sendo criadas ou revisadas na mesma tarefa. Compare o escopo solicitado e cada resultado nos dois sentidos: o que as outras specs já cobrem ou vão substituir e o que esta mudança duplicaria, contrariaria ou tornaria obsoleto nelas.

- Revise o escopo e os critérios de cada spec proposta, ativa e finalizada. Use `myspec <id-spec> criterio` para localizar critérios, `myspec <id-spec> criterio <N>` para ler o cenário completo e `myspec <id-spec> ler` para conferir escopo e dependências. Compare as precondições e os resultados onde houver possível sobreposição. Specs descartadas servem de contexto histórico e não dão cobertura.
- Mantenha cada resultado exigido na spec responsável por entregá-lo. Em sobreposição parcial, escreva só o resultado adicional ou alterado e cite a outra spec e o critério em Escopo quando forem pré-requisito. Para trabalho finalizado, confirme que o comportamento continua válido e prescreva qualquer alteração em nova spec numerada.
- Quando uma spec proposta ou ativa substituir trabalho pendente, concilie as duas specs na mesma tarefa dentro do escopo autorizado pelo desenvolvedor. Remova requisitos duplicados ou obsoletos das specs afetadas, inclusive de escopo e suposições. Preserve os resultados necessários antes da entrega de uma mudança posterior e explicite a ordem de implementação quando ela importar. Uma proposta por si só não define precedência nem comprova entrega. Se a responsabilidade pelo requisito, a ordem pretendida ou a revisão de outra spec exigir decisão, mostre os IDs das specs e dos critérios afetados e resolva com o desenvolvedor antes de gravar a mudança em conflito.
- Se a solicitação já estiver totalmente coberta, indique a spec e os critérios existentes e dispense a criação de outra spec. Se a conciliação deixar uma spec existente sem trabalho próprio, siga as regras de ciclo de vida acima. Para specs afetadas que tenham árvore ou inspeção, indique quais artefatos precisam ser conferidos à luz dos critérios revisados.

## Fluxo

1. Leia a solicitação, o contexto relevante do repositório, as orientações aprovadas e `minhas-specs/metricas/` (quando existir, via `myspec metrica -f`) para conhecer os portões aplicáveis. Faça a revisão entre specs descrita acima, inclusive ao alterar um único critério.
2. Faça perguntas objetivas somente para ambiguidades relevantes que alterem escopo ou comportamento observável; nos demais casos, registre suposições conservadoras.
3. Para uma nova spec, sugira um nome curto em kebab-case e atribua o próximo prefixo de três dígitos (`001`, `002`, ...) livre entre as pastas em `minhas-specs/specs/` e as entradas em `manifesto.json`. Para uma revisão, use a pasta existente e preserve sua situação.
4. Antes de salvar, confira se o conjunto resultante é testável, descreve o estado atual, respeita as orientações aprovadas e está livre de requisitos duplicados ou obsoletos. Use [assets/modelo-de-spec.md](assets/modelo-de-spec.md) para specs novas.
5. Salve cada `spec.md` afetado e registre as specs novas no `manifesto.json`. Informe os caminhos alterados, os critérios movidos ou removidos, as dependências e as suposições registradas.

## Regras dos critérios de aceitação

- Os critérios de aceitação em `spec.md` são a fonte única da verdade dos comportamentos observáveis específicos da mudança. Cubra cada resultado obrigatório ou meta mensurável introduzida pela spec, inclusive os itens mencionados em Resumo, Escopo ou Suposições. Use os IDs dos critérios na árvore, nas evidências de implementação e nas inspeções.
- Escreva cada critério como cenário BDD com ID estável (`CA-01`, `CA-02`, ...), precondições concretas `Dado`, uma ação/evento `Quando` e resultados verificáveis `Então` (e `E`) com entradas, valores esperados, efeitos de estado ou limites/unidades. Evite frases vagas ("funciona corretamente"). Não exige executor Gherkin nem convenção de nome de teste.
- Separe caminhos distintos de sucesso, rejeição, permissão, fronteira e integridade de dados em critérios distintos.
- Exija práticas de código, orientações gerais, regras de arquitetura e portões de métricas aprovados diretamente de seus documentos. Compare cada CA proposto com essas fontes e mantenha só o resultado específico da mudança. Cite regras herdadas quando precisar de contexto e exponha conflitos com orientações aprovadas para resolução.
- Descreva resultados, não planos de implementação; não invente comportamento além da solicitação.
