# Dados e nomes de testes

Status: Proposto

Criado por: `{{author}}`

Criado em: `{{date}}`

Aplica-se a: `myspec-implementar`, `myspec-corrigir`, `myspec-inspecionar`, `myspec-auditar`, `myspec-quantificar`

## Regra

Nomeie cada teste automatizado .NET no formato `Method_Condition_Result`. Use a operação testada, a entrada ou o estado relevante e o resultado esperado, como em `Parse_EmptyInput_ReturnsValidationError`. Deixe Arrange, Act e Assert fáceis de identificar, com a ação e as asserções visíveis no corpo do teste.

Mantenha os casos parametrizados e a construção de fixtures em provedores de dados ou builders nomeados. Reaproveite provedores existentes quando servirem ao cenário. Mantenha valores simples no próprio teste quando ajudarem a entender o cenário e forneça uma instância nova ou cópia de cada fixture mutável por execução.

No xUnit, mantenha os dados específicos de uma classe de testes em um arquivo correspondente `*TestData.cs`. Exponha os casos de uma teoria em um membro público e estático cujo nome descreva o cenário e termine em `TestData`. Referencie-o com `nameof` e `MemberType` em `MemberData` e preserve os tipos e a ordem dos parâmetros da teoria.

Crie mocks novos por teste com a biblioteca adotada no repositório. Deixe as configurações específicas do cenário no Arrange e as compartilhadas na classe de testes ou em um auxiliar de testes adequado.

## Verificação

O portão confere o nome `Method_Condition_Result` e verifica se cada `MemberData` do xUnit usa `nameof(...TestData)` e `MemberType = typeof(...)`. Os testes da categoria `Architecture` seguem a convenção de nomes das regras de dependência.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "test-naming",
  "workingDir": ".",
  "commands": [
    "dotnet run --file minhas-specs/medicao/.verify/Verify.cs -- --approved"
  ]
}
```

## Histórico de aprovação

- Nenhuma aprovação registrada.
