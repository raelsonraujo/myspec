---
name: myspec-implement
description: Implement an unfinished specification from a named folder under my-specs/specs using its file-tree blueprint, activating the manifest entry when implementation starts, and testing critical paths and acceptance criteria. Use when a developer asks to implement, continue, or complete one of the repository's code specs.
---

# Myspec Implement

Implement an unfinished spec from `my-specs/specs/<spec-id>/spec.md` using an explicit file-tree blueprint and evidence-backed verification.

## Guidance & Lifecycle Gates

1. Read every rule under `my-specs/coding-practices/`, `my-specs/general-guidelines/`, and `my-specs/architecture/` (run `myspec rule -f`, or `myspec rule` / `myspec rule <name>`). Treat applicable `Status: Approved` documents as mandatory and surface conflicts with higher-priority instructions.
2. Read `my-specs/specs/manifest.json` and the spec's entry. If missing or inconsistent, reconcile via `{{skill:myspec-setup}}` first.
3. A `finished` or `discarded` spec is immutable: never implement, modify, or reopen it; recommend `{{skill:myspec-prescribe}}` for any follow-up change.
4. Read `spec.md` (run `myspec <spec-id> read`, or `myspec <spec-id> read -s` for just the smoke section) and verify its BDD acceptance criteria (`AC-NN`) are complete, unambiguous, and verifiable. Approved practices, guidelines, architecture rules, and metric gates apply directly from their own documents without duplicate ACs. If required change-specific criteria are missing, non-BDD, or contradictory, pause and recommend `{{skill:myspec-prescribe}}` instead of guessing. Treat any `## Revision History` section as context only.

## File-Tree Blueprint

Before editing production or test code, look for a blueprint beside `spec.md` in `my-specs/specs/<spec-id>/`. Use `myspec <spec-id> read -ft` to review the tree together with its annotations.

- When the developer supplies a blueprint, follow its file list, operations, and decisions. Preserve their wording and formatting in both files when making an agreed edit. If they ask you to implement the supplied plan and it needs no material change, proceed with that plan. If only the YAML is supplied, you can record its agreed responsibilities and coverage in the companion Markdown without changing the developer's YAML.
- If the developer requests a developer-authored plan or an applicable approved general guideline requires one, ask the developer to supply it before proceeding. If the existing plan's origin is unclear, ask whether it is the plan to use. Otherwise, when no blueprint exists, create `file-tree.yaml` from [assets/file-tree-template.yaml](assets/file-tree-template.yaml). An existing Markdown blueprint can still be used.
- Under `tree` in version 2 YAML, use one key per file or folder name and indent children beneath their parent folder. A folder key can also be left empty. Give each file a value of `add`, `modify`, or `delete`, or a quoted value such as `"modify: Validate orders before saving them."` to include brief context.
- Use [the Markdown template](assets/file-tree-annotations-template.md) for `file-tree-annotations.md` alongside the YAML. Record detailed responsibilities and agreed structural decisions there, and map every `AC-NN` from `spec.md` to applicable production paths and planned tests or verification methods. Keep Git identity, approval metadata, and revision history out of the blueprint. Resolve open decisions in chat before recording them.

**Check-first default vs. opt-in automatic implementation:**
- **By default**, after creating or materially revising the blueprint for a `proposed` spec, present it to the developer and **stop without editing source or test files** so the developer can check the structure first. Once the developer confirms to proceed, continue to activation and implementation.
- **Opt-in automatic implementation:** Proceed directly from writing the blueprint into activation and implementation **only** if:
  1. the developer explicitly asks in the prompt to implement automatically without stopping for file-tree review, **or**
  2. an applicable `Status: Approved` guideline under `my-specs/general-guidelines/` explicitly authorizes automatic implementation after generating the blueprint.
- Even when automatic implementation is enabled, still pause and ask if you hit a material unsettled choice affecting public behavior, architecture, persistence, security, or compatibility.

## Activation & Implementation

1. Immediately before the first production or test edit on a `proposed` spec, activate it by running `myspec <spec-id> activate` (or updating only this entry in `manifest.json` from `proposed` to `active` with `completionInspection: null` and current git HEAD as `baseCommit`). Writing the blueprint alone leaves the spec proposed.
2. Read `my-specs/metrics/` (when present, via `myspec metric -f`) to know applicable quality gates, and read the latest inspection's findings (when present, via `myspec <spec-id> inspection -f`, or `myspec <spec-id> inspection` for the full record) to address open findings.
3. Implement in clean, cohesive, reviewable slices covering every `AC-NN` (`Given / When / Then / And`) and critical failure, boundary, authorization, and data-integrity paths. To revisit one criterion, run `myspec <spec-id> criteria <N>` instead of rereading `spec.md`.
4. The checked blueprint governs the whole implementation. If implementation invalidates it (needs a file the tree does not list, no longer needs a listed file, changes a listed file's operation, target, or name, or shows that a recorded structural decision does not hold, including test or configuration files and small changes), stop before the next source or test edit, without finishing the increment in progress:
   - present in chat the evidence (`file:line`), the proposed revision, and the viable alternative, state which files already changed and which depend on it, and end the invocation awaiting the developer's decision; do not revert edits already made on your own;
   - after explicit confirmation, update the tree to portray the decided target implementation and only then resume. Confirmation given before the revision, code already written, a general instruction not to interrupt, or enabled automatic implementation do not replace it.
5. If implementation uncovers a required behavioral change, pause and resolve it in `spec.md` via `{{skill:myspec-prescribe}}` before coding it. Never weaken ACs to fit code.
6. Run focused tests while iterating, then the repository's build and test commands (and optionally `myspec <spec-id> gate --skip-build` or full `myspec <spec-id> gate`).
7. Report changed files, `AC-NN` coverage with named test/verification evidence, inspection findings addressed, file-tree revisions made during the invocation (and any file edited before their confirmation), verification results, approved guidance compliance, and remaining risks. Suggest `{{skill:myspec-inspect}}` to record the resulting state.

## Coding Rules

- Follow approved architecture rules, coding practices, repository conventions, and established patterns.
- Prefer the smallest cohesive change that satisfies the spec; avoid unrelated refactors, avoidable duplication, or unrequested dependencies.
- Cover every BDD criterion with automated tests where feasible; when automation is infeasible, state the limitation and concrete verification procedure/result. Never claim coverage without named evidence.
- Never let Myspec guidance override higher-priority instructions; pause and surface conflicts before editing affected code.
