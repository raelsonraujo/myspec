# my-specs

Repository contract used by the Myspec skills. Metric and rule documents start as `Status: Proposed` and only constrain the skills after a developer explicitly approves them (`Status: Approved`).

Contract documents are shared with the team and record their creator and approvers from Git. Everything under `specs/` is the developer's local working record: it carries no Git identity, only a status and a dated revision history.

| Path | Content | Created by |
| --- | --- | --- |
| `metrics/` | One quality metric the developer chose per file, with how to measure it and its gates | `myspec-setup` |
| `measurement/` | Scripts and settings that measure the metrics, with installation steps in its README; absent without a tooling template | `myspec install --tooling` |
| `architecture/` | One architectural rule per file, covering design patterns, component boundaries, or persistence, infrastructure, and testing tools | `myspec-setup` |
| `coding-practices/` | One code-level convention per file, such as test naming, data organization, or annotations | `myspec-setup` |
| `general-guidelines/` | One guideline shared by all Myspec skills per file, including the build and test commands | `myspec-setup` |
| `reports/quality-report.md` | Project-wide values of the approved metrics with improvement opportunities. The `reports/` folder carries its own `.gitignore` and stays out of version control | `myspec-quantify` |
| `reports/compliance-report.md` | Project-wide assessment of approved repository rules, with evidence, violations, and review gaps | `myspec-audit` |
| `specs/manifest.json` | Spec lifecycle and final inspection references | `myspec-setup`, `myspec-prescribe`, `myspec-implement`, `myspec-inspect` |
| `specs/NNN-<name>/` | `spec.md`, `file-tree.yaml`, `file-tree-annotations.md`, and `inspections/inspection-NNN.md` for each change | `myspec-prescribe`, `myspec-implement`, `myspec-inspect` |

## Workflow

`specs/manifest.json` tracks every spec by its exact folder name. Setup builds it from existing implementation and inspection evidence when missing. The only lifecycle is `proposed → active → finished`: prescribe adds new specs as `proposed`; implement uses the developer's blueprint or drafts `file-tree.yaml` for review and activates the spec (`myspec <id> activate`, recording `baseCommit`) immediately before editing source/test code; inspect runs deterministic gates via `myspec <id> gate` (preferably in a fresh context), records a `Ready` or `Ready with observations` inspection with the inspected commit, and presents findings so the developer can finalize via `myspec <id> finish` or explicit confirmation. Only then does the manifest entry become `finished` with its `completionInspection`. A blocked inspection leaves the spec active. A `proposed` spec the developer decides not to implement becomes `discarded`, a final status with `completionInspection: null`; its folder stays as a record. The Portuguese workspace uses `specs/manifesto.json` with Brazilian Portuguese keys (`commitBase`) and the lifecycle `proposta → ativa → finalizada`, plus `descartada`. Language migration translates the manifest representation while retaining IDs, status meaning, completion sequences, and custom fields.

```json
{
  "version": 1,
  "specs": [
    { "id": "001-example", "status": "finished", "completionInspection": "002", "baseCommit": "a1b2c3d" },
    { "id": "002-follow-up", "status": "proposed", "completionInspection": null }
  ]
}
```

`completionInspection` identifies the three-digit sequence of the final inspection in that spec's `inspections/` folder; unfinished entries use `null`. Finished specs, their trees, inspections, and completion entries remain immutable. Every later change that can impact their behavior or implementation, including fixes, patches, and refactors that preserve their criteria, requires a new spec. The new spec may change the same source files and explicitly describe the later behavior while preserving the finished spec as history. Discarded specs are immutable too; resuming their subject requires a new spec. Status never goes backward.

The BDD acceptance criteria in each `spec.md` are the single source of truth for that change's specific measurable behaviors. Prescription defines every required change-specific outcome as an identified `Given / When / Then` scenario (`AC-01`, etc.); the file tree maps those IDs to production and verification locations, implementation verifies their outcomes, and inspection judges the same scenarios with evidence. Summary, scope, and assumptions provide context and boundaries, without creating additional behavioral requirements.

To set the plan yourself, write `file-tree.yaml` beside `spec.md` using the YAML template bundled with `myspec-implement`. Indent each file or subfolder beneath its parent under `tree`. Give files an operation as their value, with optional context such as `"modify: Validate orders before saving them."`. Use `file-tree-annotations.md` for detailed responsibilities, acceptance-criteria coverage, and structural decisions. An approved general guideline can require developer-authored plans. Use `myspec <id> read -ft` to review the tree with annotations and `myspec <id> open -ft` to edit the plan. Existing YAML and Markdown plans continue to work.

Proposed and active specs describe only the unit of work they currently require, as-is. Creating or revising a spec removes obsolete context, scope, and criteria and rewrites what still applies as a direct requirement, without comparisons with earlier revisions in the body. When earlier context matters, such as when a spec changes behavior delivered by another spec, it goes only in an optional `## Revision History` section at the end of the spec, or the equivalent section the project already uses, stating what changed and why. Implementation and inspection treat that section as context, never as requirements. Finished specs stay frozen.

Approved architecture rules, coding practices, general guidelines, and quality metric gates are enforced directly from their source documents without an AC in each spec. Do not repeat or paraphrase repository rules as criteria, including generic compliance criteria; reference the source only when context is needed. Their absence from the criteria is not a contract gap, and inspection reports violations against the source rule separately from AC results.

Resolve missing, ambiguous, or changed behaviors in the spec's criteria before affected implementation work. Inspection reports contract gaps and cannot declare completion while a criterion is unmet or lacks evidence. Existing specs are not rewritten automatically on install. BDD scenarios may stay in Markdown and use the repository's existing test tooling and naming conventions.

Patching is the exception for unfinished work or changes that cannot impact a finished spec: an eligible change needs no new spec or BDD criteria. Its default limit is five files, including tests; an applicable project general guideline with `Status: Approved` under `general-guidelines/` may override that file-count limit. Its other scope gates still apply, and it must preserve the criteria of any implemented spec it touches.

| Skill | Role |
| --- | --- |
| `myspec-setup` | Build the spec manifest and define metrics and their gates, architecture rules, coding practices, and general guidelines. |
| `myspec-prescribe` | Turn a change request into a testable spec and register it as proposed. |
| `myspec-implement` | Use or create the file-tree blueprint (check-first by default, opt-in auto-implement), activate the spec, and implement it. |
| `myspec-inspect` | Review the implementation (preferably in a fresh context) against the spec, approved rules, and `myspec gate`, then record an inspection for finalization via `myspec finish`. |
| `myspec-patch` | Make a small fix of at most five files by default (verified with `myspec check-patch`), overridable by an approved project general guideline; impacts on finished specs require a new spec. |
| `myspec-quantify` | Run `myspec gate --project` to judge project-wide approved metrics and suggest improvements that can start new specs. |
| `myspec-audit` | Sweep the whole project for compliance with approved repository rules, record evidence and review gaps, and prioritize follow-up. |

Use audit for project-wide adherence to rules, quantify for metric measurement, and inspect for one spec's acceptance review. Audit needs no metrics or specs and writes only `reports/compliance-report.md`. It follows each rule's scope and exceptions, distinguishes violations from missing evidence, makes partial review explicit, and revisits previous findings. It does not fix code or change spec lifecycle states.

A typical cycle after setup:

```text
prescribe > implement (file tree check, or opt-in auto) > implement > inspect (`myspec gate`) > `myspec finish` > prescribe (next spec)
```

Repeat implement or patch followed by inspect as often as needed. Prefer implement over patch when a change exceeds the applicable patch file limit or affects a `proposed` spec or one without a file-tree blueprint.

- `myspec approve <path>` approves contract documents with Git identity. `myspec <id> activate` activates a spec and records `baseCommit`. `myspec <id> discard` marks a `proposed` spec as `discarded` while keeping its folder as a record.
- `myspec [<id>] gate [--project]` runs builds, tests, structured metric checks, and file-tree drift checks. `myspec <id> finish` verifies the latest passing inspection and Git baseline before finalizing. `myspec check-patch` validates patch eligibility.
- `myspec list` prints all numbered specs in order as `NNN - title [status]`. Specs without a manifest entry appear as `unregistered`. Use `--filter` or `-f` with comma-separated statuses, such as `myspec list -f active,finished`.
- `myspec <id> criteria [<N>]` lists criteria or prints one in full. `myspec <id> read` prints `spec.md`. Use `-s` for the smoke section, `-ft` for the tree and annotations, or `-fty` for the original YAML.
- `myspec <id> inspection` prints the latest inspection, its verdict with `-s`, or its current findings with `-f`.
- `myspec rule` and `myspec metric` list contract documents, print a named document, or print all documents in that category with `-f`.

`read`, `inspection`, `rule`, and `metric` omit history sections by default. Use `-h` or `--historico` to print only the history, including `Revision History` in specs, `Approval History` in contract documents, and `Previous Findings` in inspections. Use `myspec <id> read -ft -h` when the annotations or legacy Markdown file tree have a history section, and `--help` for command usage.

Invoke a skill with `$name` in Codex or `/name` in Claude Code and Gemini (Antigravity / Gemini CLI), e.g. `$myspec-setup` or `/myspec-setup`.

`specs/manifest.json` is maintained by the skills; setup initializes it without resetting existing statuses. `myspec.json` is maintained by the `myspec` CLI; do not edit it by hand.
