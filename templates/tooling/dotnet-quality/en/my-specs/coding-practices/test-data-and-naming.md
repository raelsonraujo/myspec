# Test Data and Naming

Status: Proposed

Created by: `{{author}}`

Created on: `{{date}}`

Applies to: `myspec-implement`, `myspec-patch`, `myspec-inspect`, `myspec-audit`, `myspec-quantify`

## Rule

Name each automated .NET test `Method_Condition_Result`. Use the operation under test, the relevant input or state, and the expected result, as in `Parse_EmptyInput_ReturnsValidationError`. Keep Arrange, Act, and Assert easy to identify, with the action and the assertions visible in the test body.

Keep parameterized cases and fixture construction in named data providers or builders. Reuse existing providers when they fit. Keep simple values inline when they clarify the scenario, and return a fresh instance or copy of each mutable fixture per test invocation.

For xUnit, keep class-specific data in a paired `*TestData.cs` file. Expose theory rows through a public static member whose name describes the scenario and ends in `TestData`. Reference it with `nameof` and `MemberType` in `MemberData` and match row types and order to the theory parameters.

Create fresh mocks per test using the repository's mocking library. Keep scenario-specific setups in Arrange and shared setups in the test class or a suitable test helper.

## Verification

The gate checks the `Method_Condition_Result` name and verifies that each xUnit `MemberData` uses `nameof(...TestData)` and `MemberType = typeof(...)`. Tests in the `Architecture` category follow the dependency-rule naming convention.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "test-naming",
  "workingDir": ".",
  "commands": [
    "dotnet run --file my-specs/measurement/.verify/Verify.cs -- --approved"
  ]
}
```

## Approval History

- No approvals recorded.
