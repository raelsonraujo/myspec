---
name: myspec-implementar
description: Implementa uma especificação ainda não finalizada a partir do plano de árvore de arquivos em uma pasta de minhas-specs/specs, ativa a entrada no manifesto ao iniciar e testa os caminhos críticos e os critérios de aceitação. Use para implementar, continuar ou concluir uma especificação de código.
---

# Myspec Implementar

Implemente uma spec ainda não finalizada de `minhas-specs/specs/<id-spec>/spec.md` usando um plano explícito de árvore de arquivos e verificação com evidências.

> **Comandos da CLI:** cada comando tem dois nomes válidos: o em inglês responde em inglês, e o em português responde em português. `gate` ou `portao`, `finish` ou `finalizar`, `activate` ou `ativar`, `approve` ou `aprovar`, `check-patch` ou `conferir-correcao`, `read` ou `ler`, `inspection` ou `inspecao`, `rule` ou `regra`, `metric` ou `metrica`.

## Portões de orientações e ciclo de vida

1. Leia toda regra em `minhas-specs/praticas-de-codigo/`, `minhas-specs/orientacoes-gerais/` e `minhas-specs/arquitetura/` (rode `myspec regra -f`, ou `myspec regra` / `myspec regra <nome>`). Trate documentos aplicáveis com `Status: Aprovado` como obrigatórios e exponha conflitos com instruções de maior prioridade.
2. Leia `minhas-specs/specs/manifesto.json` e a entrada da spec. Se estiver ausente ou inconsistente, reconcilie via `{{skill:myspec-configurar}}` primeiro.
3. Uma spec `finalizada` ou `descartada` é imutável: nunca a implemente, altere ou reabra; recomende `{{skill:myspec-prescrever}}` para qualquer trabalho posterior.
4. Leia `spec.md` (rode `myspec <id-spec> ler`, ou `myspec <id-spec> ler -s` para só a seção de smoke) e confirme que seus critérios BDD (`CA-NN`) estão completos, claros e verificáveis. Práticas, orientações, regras de arquitetura e portões de métricas aprovados aplicam-se diretamente de seus documentos, sem CAs duplicados. Se faltarem critérios específicos da mudança ou houver contradição, pause e recomende `{{skill:myspec-prescrever}}` em vez de adivinhar. Trate `## Histórico de revisões` apenas como contexto.

## Plano de árvore de arquivos

Antes de editar código de produção ou testes, procure um plano ao lado de `spec.md` em `minhas-specs/specs/<id-spec>/`. Use `myspec <id-spec> ler -ft` para conferir a árvore junto com as anotações.

- Quando o desenvolvedor fornecer um plano, siga a lista de arquivos, as operações e as decisões dele. Preserve o texto e a formatação dos dois arquivos ao fazer uma edição combinada. Se ele pedir a implementação do plano que forneceu e nenhuma mudança material for necessária, prossiga com esse plano. Se ele fornecer só o YAML, você pode registrar as responsabilidades e a cobertura já acordadas no Markdown complementar e preservar o YAML do desenvolvedor.
- Se o desenvolvedor pedir um plano de autoria própria ou uma orientação geral aprovada aplicável exigir isso, solicite o plano antes de prosseguir. Se a origem do plano existente estiver incerta, confirme se é o plano a seguir. Nos demais casos, quando ainda não houver plano, crie `arvore-de-arquivos.yaml` com o [modelo YAML](assets/modelo-de-arvore-de-arquivos.yaml). Um plano Markdown existente também pode ser usado.
- Em YAML versão 2, use uma chave por nome de arquivo ou pasta sob `tree` e indente os filhos sob a pasta correspondente. Uma chave de pasta também pode ficar vazia. Dê a cada arquivo o valor `add`, `modify` ou `delete`. Para explicar a operação, use um valor entre aspas como `"modify: Validar pedidos antes de salvá-los."`.
- Use o [modelo Markdown](assets/modelo-de-anotacoes-da-arvore-de-arquivos.md) para criar `anotacoes-da-arvore-de-arquivos.md` ao lado do YAML. Registre ali as responsabilidades detalhadas e as decisões estruturais acordadas. Mapeie cada `CA-NN` de `spec.md` aos caminhos de produção aplicáveis e aos testes ou métodos de verificação planejados. Mantenha identidade Git, dados de aprovação e histórico de revisões fora do plano. Resolva decisões pendentes no chat antes de registrá-las.

**Padrão conferir-antes vs. implementação automática opcional:**
- **Por padrão**, após criar ou revisar materialmente o plano de uma spec `proposta`, apresente-o ao desenvolvedor e **pare sem editar código ou testes** para que ele confira a estrutura. Após a confirmação, avance para ativação e implementação.
- **Implementação automática opcional:** Prossiga diretamente da criação do plano para ativação e implementação **somente** se:
  1. o desenvolvedor pedir explicitamente no prompt para implementar automaticamente sem parar na revisão da árvore, **ou**
  2. uma orientação geral aplicável com `Status: Aprovado` em `minhas-specs/orientacoes-gerais/` autorizar explicitamente a implementação automática após gerar o plano.
- Mesmo com implementação automática habilitada, pause e pergunte se surgir decisão relevante não resolvida que afete comportamento público, arquitetura, persistência, segurança ou compatibilidade.

## Ativação e implementação

1. Imediatamente antes da primeira edição de código ou teste em uma spec `proposta`, ative-a executando `myspec <id-spec> activate` (ou alterando somente essa entrada no `manifesto.json` de `proposta` para `ativa`, com `inspecaoDeConclusao: null` e o HEAD Git atual em `commitBase`). A criação do plano mantém a spec como proposta.
2. Leia `minhas-specs/metricas/` (quando existir, via `myspec metrica -f`) para conhecer os portões de qualidade aplicáveis e leia os achados da inspeção mais recente (quando existir, via `myspec <id-spec> inspecao -f`, ou `myspec <id-spec> inspecao` para o registro completo) para tratar achados abertos.
3. Implemente em fatias limpas, coesas e revisáveis, cobrindo cada `CA-NN` (`Dado / Quando / Então / E`) e caminhos críticos de falha, fronteira, autorização e integridade de dados. Para rever um critério, rode `myspec <id-spec> criterio <N>` em vez de reler o `spec.md`.
4. O plano conferido vale durante toda a implementação. Se a implementação o invalidar (precisar de um arquivo que ele não lista, deixar de precisar de um que ele lista, trocar a operação, o alvo ou o nome de um arquivo listado ou mostrar que uma decisão estrutural registrada não se sustenta, inclusive em testes ou configuração e em mudança pequena), pare antes da próxima edição de código ou teste, sem terminar o incremento em andamento:
   - apresente no chat a evidência (`arquivo:linha`), a revisão proposta e a alternativa viável, informe quais arquivos já mudaram e quais dependem dela, e encerre a invocação aguardando a decisão do desenvolvedor; não desfaça por conta própria o que já foi editado;
   - após a confirmação explícita, atualize a árvore para retratar a implementação alvo decidida e só então retome. Confirmação anterior à revisão, código já escrito, instrução genérica para não interromper ou implementação automática habilitada não a substituem.
5. Se a implementação revelar mudança comportamental necessária, pause e resolva em `spec.md` via `{{skill:myspec-prescrever}}` antes de codificar. Nunca enfraqueça CAs para caber no código.
6. Execute testes focados durante a iteração e depois os comandos de build e teste do repositório (e opcionalmente `myspec <id-spec> gate --skip-build` ou `myspec <id-spec> gate` completo).
7. Informe arquivos alterados, cobertura de `CA-NN` com evidência nomeada de teste/verificação, achados de inspeção tratados, revisões da árvore feitas na invocação (e qualquer arquivo editado antes da confirmação delas), resultados da verificação, aderência às orientações aprovadas e riscos remanescentes. Sugira `{{skill:myspec-inspecionar}}` para registrar o estado resultante.

## Regras de código

- Siga as regras de arquitetura e práticas de código aprovadas, convenções do repositório e padrões estabelecidos.
- Prefira a menor mudança coesa que atenda à spec; evite refatorações não relacionadas, duplicação evitável ou dependências não solicitadas.
- Cubra cada critério BDD com testes automatizados quando viável; quando inviável, declare a limitação e o procedimento concreto de verificação e resultado. Nunca afirme cobertura sem evidência nomeada.
- Nunca permita que orientações Myspec sobrescrevam instruções de maior prioridade; pause e exponha conflitos antes de editar o código afetado.
