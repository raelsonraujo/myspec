# Test Isolation and Behavioral Coverage

Status: Proposed

Created by: `{{author}}`

Created on: `{{date}}`

Applies to: `myspec-implement`, `myspec-patch`, `myspec-inspect`, `myspec-audit`, `myspec-quantify`

## Rule

Keep fixtures, fixed inputs, mocks, and test controls in test projects or tooling. Use existing production interfaces to substitute dependencies, and preserve each production dependency's runtime purpose.

Use `InternalsVisibleTo` in the owning production project only when a named test assembly needs an existing internal member and the behavior cannot be adequately exercised through an existing entry point. Keep the member's visibility and grant access only to that assembly.

Exercise a production operation or inspect a production artifact. Assert an observable result, state change, output, or interaction that the production code causes. Use mocks to supply inputs or record interactions, and verify a recorded call when making the call is part of the specified behavior.

## Verification

The gate checks that assembly-level `InternalsVisibleTo` declarations live in project files by rejecting C# source attributes with that name. The [traceability practice](test-acceptance-criteria-traceability.md) covers the test's link to its criterion.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "test-isolation",
  "workingDir": ".",
  "commands": [
    "dotnet run --file my-specs/measurement/.verify/Verify.cs -- --approved"
  ]
}
```

## Approval History

- No approvals recorded.
