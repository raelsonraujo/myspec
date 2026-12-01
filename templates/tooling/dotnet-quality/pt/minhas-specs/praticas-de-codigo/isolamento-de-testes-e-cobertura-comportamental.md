# Isolamento de testes e cobertura comportamental

Status: Proposto

Criado por: `{{author}}`

Criado em: `{{date}}`

Aplica-se a: `myspec-implementar`, `myspec-corrigir`, `myspec-inspecionar`, `myspec-auditar`, `myspec-quantificar`

## Regra

Mantenha fixtures, entradas fixas, mocks e controles de teste nos projetos ou ferramentas de teste. Use as interfaces de produção existentes para substituir dependências nos testes e preserve a finalidade de cada dependência em tempo de execução.

Use `InternalsVisibleTo` no projeto de produção que declara o membro somente quando um assembly de testes nomeado precisar acessar um membro interno existente e os pontos de entrada disponíveis forem insuficientes para exercitar o comportamento. Preserve a visibilidade do membro e conceda acesso apenas a esse assembly.

Exercite uma operação de produção ou inspecione um artefato de produção. Verifique um resultado, uma mudança de estado, uma saída ou uma interação observável causada pelo código de produção. Use mocks para fornecer entradas ou registrar interações. Verifique uma chamada registrada quando realizá-la fizer parte do comportamento especificado.

## Verificação

O portão verifica se as declarações `InternalsVisibleTo` de assembly ficam nos arquivos de projeto ao rejeitar atributos com esse nome em fontes C#. A [prática de rastreabilidade](rastreabilidade-de-testes-a-criterios-de-aceitacao.md) trata do vínculo do teste com o critério.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "test-isolation",
  "workingDir": ".",
  "commands": [
    "dotnet run --file minhas-specs/medicao/.verify/Verify.cs -- --approved"
  ]
}
```

## Histórico de aprovação

- Nenhuma aprovação registrada.
