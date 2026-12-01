# Test Traceability to Acceptance Criteria

Status: Proposed

Created by: `{{author}}`

Created on: `{{date}}`

Applies to: `myspec-implement`, `myspec-patch`, `myspec-inspect`, `myspec-audit`, `myspec-quantify`

## Rule

Link each retained automated behavioral test to at least one acceptance criterion, with one `SpecAC` entry per criterion it verifies. Use the exact spec folder name and stable criterion ID in the form `<spec-folder>/<criterion-id>`. In xUnit, use a trait such as `[Trait("SpecAC", "001-validate-input/AC-01")]`. When the test framework lacks metadata, place a `// SpecAC: 001-validate-input/AC-01` comment directly above the test.

Exercise the referenced scenario and assert at least one outcome from the criterion. When multiple tests verify the same criterion, each test's assertions should make its contribution clear.

Remove temporary debugging tests before handoff. If a test should be retained and needs a new or revised criterion, follow the specification workflow. Use a new spec for changes to behavior described by a finished spec.

Remove an obsolete test only when its criterion has been superseded and the test covers only obsolete behavior. Preserve any outcomes that still apply and update their assertions and `SpecAC` entries as needed. Remove fixture code that has no remaining references.

## Verification

The gate checks that C# tests discovered by their xUnit, NUnit, or MSTest attributes declare at least one literal `SpecAC` value in their metadata or a comment, and that each value resolves to an existing criterion. Tests in the `Architecture` category follow the dependency-rule convention.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "test-traceability",
  "workingDir": ".",
  "commands": [
    "dotnet run --file my-specs/measurement/.verify/Verify.cs -- --approved"
  ]
}
```

## Approval History

- No approvals recorded.
