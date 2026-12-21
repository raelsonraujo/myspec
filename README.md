# myspec

**Português** · [English](README.en.md)

CLI de desenvolvimento orientado a especificações (SDD) para agentes de código (Codex, Claude Code e Gemini). Ela instala no repositório as skills Myspec, que conduzem o ciclo prescrever → implementar → inspecionar, e o workspace `my-specs/` (`minhas-specs/` em português), onde ficam as specs e as regras que o time aprova para os agentes seguirem. Comandos determinísticos cuidam do que não deve depender do LLM: aprovações, ciclo de vida das specs, build, testes e métricas.

## Instalação

Você precisa de Node.js 20 ou superior. Baixe o pacote da versão 0.9.3 e rode os comandos abaixo na pasta onde salvou o arquivo. [Baixar myspec-0.9.3.tgz](https://github.com/raelsonraujo/myspec/releases/download/v0.9.3/myspec-0.9.3.tgz)

```bash
npm install -g --ignore-scripts ./myspec-0.9.3.tgz
myspec --version
```

Para conferir a origem e a integridade do arquivo antes de instalar, use a [CLI do GitHub](https://cli.github.com/manual/gh_release_verify-asset):

```bash
gh release verify-asset v0.9.3 ./myspec-0.9.3.tgz --repo raelsonraujo/myspec
```

## Configurando um repositório: `myspec install`

Na raiz do repositório, escolha o agente e o idioma:

```bash
myspec install -p claude -l pt
```

| Opção | Valores | Descrição |
| --- | --- | --- |
| `-p, --provider` | `codex`, `claude`, `gemini` ou combinação (`codex,claude`) | Agente que recebe as skills. Pode ser repetida. |
| `-l, --language` | `en`, `pt` | Idioma das skills e do workspace. |
| `-t, --tooling` | `dotnet-quality` | Template inicial de medição de qualidade (opcional). |
| `-d, --dir` | caminho | Repositório de destino (padrão: diretório atual). |

O comando gera:

```text
<repo>/
├── .claude/skills/myspec-*/    # .codex/skills/ no Codex, .agents/skills/ no Gemini
└── minhas-specs/               # my-specs/ em inglês
    ├── metricas/               # uma métrica de qualidade por arquivo
    ├── arquitetura/           # padrões, fronteiras entre componentes e escolhas de ferramentas
    ├── praticas-de-codigo/     # convenções de código
    ├── orientacoes-gerais/     # regras de fluxo compartilhadas do Myspec
    └── specs/                  # uma pasta NNN-<nome>/ por spec, com spec.md, árvore de arquivos e inspeções
```

E instala estas skills:

| Inglês | Português | O que faz |
| --- | --- | --- |
| `myspec-setup` | `myspec-configurar` | Define métricas, regras de arquitetura, práticas de código e orientações gerais com o desenvolvedor. |
| `myspec-prescribe` | `myspec-prescrever` | Escreve uma spec com critérios de aceitação BDD (`CA-01`, `CA-02`...). |
| `myspec-implement` | `myspec-implementar` | Planeja a árvore de arquivos, ativa a spec e implementa. |
| `myspec-inspect` | `myspec-inspecionar` | Confere a implementação contra a spec e as regras e registra uma inspeção com veredito. |
| `myspec-patch` | `myspec-corrigir` | Faz um ajuste pequeno (até 5 arquivos por padrão) sem nova spec. |
| `myspec-quantify` | `myspec-quantificar` | Mede as métricas no projeto inteiro e sugere melhorias. |
| `myspec-audit` | `myspec-auditar` | Audita o projeto inteiro contra as regras aprovadas do repositório. |

Chame uma skill com `$myspec-configurar` no Codex ou `/myspec-configurar` no Claude Code e no Gemini. Depois de instalar, comece pela skill de configuração e, em seguida, prescreva a primeira spec.

Depois de atualizar a CLI, rode `myspec install` em cada repositório para atualizar as skills e o README padrão do workspace. A atualização preserva as specs, os documentos do contrato e os READMEs personalizados. Sem `-p` ou `-l`, o comando reaproveita os valores já instalados. Os providers se acumulam, e trocar o idioma renomeia o workspace para o novo idioma. Com `-t dotnet-quality`, a CLI também gera scripts de medição para .NET (cobertura, complexidade, CRAP, acoplamento, conformidade de dependências e performance), documentos propostos de métricas e regras e um README com os comandos de instalação das dependências.

## Como escrever a árvore de arquivos à mão

Salve o [modelo YAML](templates/skills/pt/myspec-implementar/assets/modelo-de-arvore-de-arquivos.yaml) como `arvore-de-arquivos.yaml` ao lado de `spec.md`. Sob `tree`, indente arquivos e subpastas sob a pasta correspondente. Uma chave sem valor e sem filhos representa uma pasta vazia. Dê a cada arquivo o valor `add`, `modify` ou `delete`. Para explicar a operação, use um valor entre aspas como `"modify: Validar pedidos antes de salvá-los."`. Registre explicações mais longas, responsabilidades, cobertura dos critérios de aceitação e decisões estruturais em [`anotacoes-da-arvore-de-arquivos.md`](templates/skills/pt/myspec-implementar/assets/modelo-de-anotacoes-da-arvore-de-arquivos.md).

Peça à skill `myspec-implementar` que siga o plano que você escreveu. Projetos podem exigir um plano escrito pelo desenvolvedor por meio de uma orientação geral aprovada. Use `myspec <id> ler -ft` para conferir a árvore com as anotações e `myspec <id> abrir -ft` para abrir o plano. O Myspec procura `arvore-de-arquivos.yaml`, depois `arvore-de-arquivos.yml` e, por fim, o legado `arvore-de-arquivos.md`.

## Comandos

Nos comandos que recebem uma spec, a spec vem primeiro e o comando depois (`myspec 1 portao`). `<spec>` aceita o nome da pasta (`001-cancelar-pedido`) ou só o número (`1` ou `001`). Todos aceitam `-d <dir>` para apontar outro repositório. Chamados pelo nome em português, os comandos respondem em português; a saída `--json` mantém as chaves em inglês, para scripts e CI.

`ler`, `inspecao`, `regra` e `metrica` omitem as seções de histórico por padrão. Use `-h` ou `--historico` nesses comandos para imprimir apenas essas seções. Use `--help` para consultar a ajuda.

### `myspec list` (`listar`)

Lista todas as specs em ordem numérica, uma por linha no formato `NNN - título [status]`. Usa o título de `spec.md` ou, quando ele falta, o nome da pasta sem o prefixo numérico. `myspec listar` exibe os estados do manifesto em português, como `proposta`, `ativa`, `finalizada` e `descartada`, e indica `sem registro` quando a spec ainda não consta no manifesto.

Use `--filter` ou `-f` com os status desejados separados por vírgula. Tanto `list` quanto `listar` aceitam os nomes em português e inglês.

```bash
myspec listar --filter ativa,finalizada
myspec listar -f "proposta,sem registro"
```

### `myspec approve <caminho>` (`aprovar`)

Aprova um documento em `arquitetura/`, `praticas-de-codigo/`, `orientacoes-gerais/` ou `metricas/`. O comando muda o status para `Aprovado` e registra no histórico quem aprovou (pela identidade do `git config`), quando e por quê.

```bash
myspec aprovar metricas/crap-score.md -c "Aprovação inicial"
```

### `myspec <spec> activate` (`ativar`)

Muda a spec de `proposta` para `ativa` no manifesto e registra o commit atual como base. A skill de implementação faz isso antes da primeira edição; a base serve depois para o `gate` comparar o que mudou.

```bash
myspec 1 ativar
```

### `myspec <spec> discard` (`descartar`)

Marca uma spec `proposta` como `descartada` no manifesto, mantendo `inspecaoDeConclusao: null`, a pasta e o `spec.md` como registro histórico. Specs `ativa`s ou `finalizada`s não podem ser descartadas.

```bash
myspec 2 descartar
```

### `myspec [<spec>] gate` (`portao` ou `portão`)

Executa os comandos aprovados de build, testes e métricas, além das verificações automáticas declaradas nas regras aprovadas do repositório, lê os relatórios gerados (Cobertura, SARIF, TRX, Stryker e JSON) e julga os limites de cada métrica. Para uma spec ativa, também aponta arquivos alterados fora da árvore planejada. Termina com código de erro se houver falha bloqueante, então serve também para CI.

- `--project`: avalia as métricas do projeto inteiro, em vez de uma spec.
- `--skip-run` / `--skip-build`: reaproveita relatórios existentes ou pula build e testes.
- `--json`: saída para máquinas.

```bash
myspec 1 portao
myspec portao --project
```

A saída de cada comando fica em `.myspec/logs/`.

### `myspec <spec> finish` (`finalizar`)

Finaliza uma spec ativa depois de confirmar que a inspeção mais recente está `Apta` (ou `Apta com ressalvas`) e que o último `gate` completo passou no commit atual, sem alterações pendentes. `--force` aceita outro commit ou alterações pendentes, mas o `gate` aprovado continua obrigatório. Uma spec finalizada fica congelada: mudanças posteriores pedem uma nova spec.

```bash
myspec 1 finalizar
```

### `myspec check-patch` (`conferir-correcao`)

Diz se as alterações atuais no Git podem seguir como correção: no máximo 5 arquivos (`--limit <N>` muda o limite) e sem tocar specs finalizadas ou propostas. É o que a skill de correção usa para decidir se o ajuste precisa de uma spec.

### `myspec <spec> open` (`abre` ou `abrir`)

Abre o `spec.md` da spec no VS Code. Use `--file-tree` (`-ft`) para abrir a árvore de arquivos ou `--file-tree-yaml` (`-fty`) para abrir apenas a árvore em YAML. Para usar outro editor, defina `MYSPEC_EDITOR` (por exemplo, `cursor` ou `code -r`).

```bash
myspec 7 abre
myspec 7 abre -ft
myspec 7 abre -fty
```

### `myspec <spec> criteria [<N>]` (`criterio` ou `critério`)

Mostra no terminal os critérios de aceitação da spec, um por linha, com número e título. Com o número de um critério, mostra só ele, com a descrição completa (Dado/Quando/Então). Serve para achar um critério sem ler a spec inteira, tanto para o desenvolvedor quanto para os agentes.

```bash
myspec 1 criterio        # CA-01: ..., CA-02: ...
myspec 1 criterio 5      # CA-05 com a descrição
```

O número precisa ser exato: `5`, `05` e `CA-05` levam ao mesmo critério.

### `myspec <spec> read` (`ler`)

Imprime o `spec.md` no terminal. Use `--file-tree` (`-ft`) para exibir a árvore com as anotações em Markdown, `--file-tree-yaml` (`-fty`) para imprimir só o YAML original ou `--smoke` (`-s`) para ler só a seção de smoke da spec. Combine `-h` com `-ft` para consultar o histórico de revisões quando o Markdown tiver essa seção.

```bash
myspec 1 ler
myspec 1 ler -s
myspec 1 ler --historico
myspec 1 ler -ft
myspec 1 ler -fty
myspec 1 ler -ft -h
```

### `myspec <spec> inspection` (`inspecao` ou `inspeção`)

Imprime a inspeção mais recente da spec. Use `--status` (`-s`) para ver apenas o veredito, `--findings` (`-f`) para ver os achados atuais ou `--historico` (`-h`) para consultar `Achados anteriores` e outras seções de histórico presentes na inspeção.

```bash
myspec 1 inspecao
myspec 1 inspecao -s
myspec 1 inspecao -f
myspec 1 inspecao -h
```

### `myspec rule [<nome>] [--full | -f]` (`regra`)

Lista os arquivos em `praticas-de-codigo/`, `orientacoes-gerais/` e `arquitetura/`. Passe um nome ou caminho relativo para ler uma regra ou use `--full` (`-f`) para imprimir todas. Para consultar apenas o `Histórico de aprovação`, use `-h` com o nome da regra ou sem nome para consultar todas.

```bash
myspec regra
myspec regra codigo-limpo
myspec regra -f
myspec regra codigo-limpo -h
```

### `myspec metric [<nome>] [--full | -f]` (`metrica` ou `métrica`)

Lista os arquivos em `metricas/`. Passe um nome ou caminho relativo para ler uma métrica ou use `--full` (`-f`) para imprimir todas. Para consultar apenas o `Histórico de aprovação`, use `-h` com o nome da métrica ou sem nome para consultar todas.

```bash
myspec metrica
myspec metrica crap-score
myspec metrica -f
myspec metrica -h
```

## Licença

[MIT](LICENSE)
