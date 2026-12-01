# Limit of 15 Acceptance Criteria per Spec

Status: Proposed

Created by: `{{author}}`

Created on: `{{date}}`

Applies to: `myspec-prescribe`, `myspec-implement`, `myspec-inspect`, `myspec-audit`

## Rule

Each spec may contain at most **15 acceptance criteria**, including criteria added during implementation and any required performance criteria. Count every criterion in `spec.md`.

Give each criterion one observable scenario with relevant preconditions, one triggering action or event, and the expected outcomes. Give each new scenario an unused ID, keep the ID when correcting the same scenario, and retire the ID when removing a criterion.

If the work needs more than 15 criteria, split it before implementation into specs with independently verifiable deliverables. Keep every required scenario explicit. When one deliverable depends on another, record the prerequisite's exact spec folder ID and the reason in a `## Dependencies` section. Assign new prerequisite specs lower numbers than their dependents.

## Verification

The gate checks the 15-criterion cap, duplicate criterion IDs, and prerequisite references in proposed, active, and unregistered specs. It recognizes `AC-NN`, `CA-NN`, and `PERF-NN` headings and prerequisite bullets starting with the exact spec folder ID. Finished and discarded specs remain historical records.

```json myspec
{
  "kind": "verify",
  "label": "dotnet-quality-rules",
  "dotnetQualityCheck": "spec-limits",
  "workingDir": ".",
  "commands": [
    "dotnet run --file my-specs/measurement/.verify/Verify.cs -- --approved"
  ]
}
```

## Approval History

- No approvals recorded.
