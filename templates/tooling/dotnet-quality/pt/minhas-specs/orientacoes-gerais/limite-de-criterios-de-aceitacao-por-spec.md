# Limite de 15 critérios de aceitação por spec

Status: Proposto

Criado por: `{{author}}`

Criado em: `{{date}}`

Aplica-se a: `myspec-prescrever`, `myspec-implementar`, `myspec-inspecionar`, `myspec-auditar`

## Regra

Cada spec pode conter até **15 critérios de aceitação**, incluindo os acrescentados durante a implementação e os critérios obrigatórios de performance. Conte todos os critérios de `spec.md`.

Descreva um cenário observável por critério, com as precondições relevantes, uma ação ou evento que o dispara e os resultados esperados. Atribua um ID inédito a cada cenário novo, preserve o ID ao corrigir o mesmo cenário e aposente o ID ao remover um critério.

Se o trabalho exigir mais de 15 critérios, divida-o antes da implementação em specs com entregas verificáveis de forma independente. Mantenha todos os cenários necessários explícitos. Quando uma entrega depender de outra, registre o ID exato da pasta da spec que serve de pré-requisito e o motivo em uma seção `## Dependências`. Numere cada nova spec que serve de pré-requisito abaixo das que dependem dela.

## Verificação

O portão confere o limite de 15 critérios, IDs de critérios duplicados e referências a pré-requisitos em specs propostas, ativas e sem registro. Ele reconhece títulos `AC-NN`, `CA-NN` e `PERF-NN` e itens de pré-requisito iniciados pelo ID exato da pasta da spec. Specs finalizadas e descartadas são preservadas como registros históricos.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "spec-limits",
  "workingDir": ".",
  "commands": [
    "dotnet run --file minhas-specs/medicao/.verify/Verify.cs -- --approved"
  ]
}
```

## Histórico de aprovação

- Nenhuma aprovação registrada.
