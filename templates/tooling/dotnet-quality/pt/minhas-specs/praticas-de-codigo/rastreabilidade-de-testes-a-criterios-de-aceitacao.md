# Rastreabilidade de testes a critérios de aceitação

Status: Proposto

Criado por: `{{author}}`

Criado em: `{{date}}`

Aplica-se a: `myspec-implementar`, `myspec-corrigir`, `myspec-inspecionar`, `myspec-auditar`, `myspec-quantificar`

## Regra

Vincule cada teste comportamental automatizado permanente a pelo menos um critério de aceitação, com uma entrada `SpecAC` por critério verificado. Use o nome exato da pasta da spec e o ID estável do critério no formato `<pasta-da-spec>/<id-do-criterio>`. No xUnit, use um trait como `[Trait("SpecAC", "001-validar-entrada/CA-01")]`. Quando o framework não oferecer metadados, use um comentário como `// SpecAC: 001-validar-entrada/CA-01` imediatamente acima do teste.

Exercite o cenário referenciado e verifique pelo menos um resultado do critério. Quando vários testes verificarem o mesmo critério, as asserções devem deixar clara a contribuição de cada teste.

Remova testes temporários de depuração antes da entrega. Se um teste deve ser mantido e exige um critério novo ou revisado, siga o fluxo de especificação. Use uma nova spec para mudanças no comportamento descrito por uma spec finalizada.

Remova um teste obsoleto somente quando o critério tiver sido substituído e o teste cobrir apenas comportamento obsoleto. Preserve os resultados ainda válidos e atualize suas asserções e entradas `SpecAC` quando necessário. Remova o código de preparação de dados que ficar sem referências.

## Verificação

O portão verifica se os testes C# identificados por atributos do xUnit, NUnit ou MSTest declaram pelo menos um valor literal `SpecAC` nos metadados ou em comentário e se cada valor aponta para um critério existente. Os testes da categoria `Architecture` seguem a convenção das regras de dependência.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "test-traceability",
  "workingDir": ".",
  "commands": [
    "dotnet run --file minhas-specs/medicao/.verify/Verify.cs -- --approved"
  ]
}
```

## Histórico de aprovação

- Nenhuma aprovação registrada.
