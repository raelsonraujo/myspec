---
name: myspec-prescribe
description: Create or revise a testable code change specification under my-specs/specs. Use to define scope, write acceptance criteria, or reconcile proposed and active specs with other specs in the workspace.
---

# Myspec Prescribe

Turn a change request into a compact, testable contract for implementation and QA.

## Guidance & Lifecycle Gates

1. Read every rule under `my-specs/coding-practices/`, `my-specs/general-guidelines/`, and `my-specs/architecture/` (run `myspec rule -f`). Treat applicable `Status: Approved` documents as mandatory; surface conflicts with higher-priority instructions.
2. Read `my-specs/specs/manifest.json` before creating or revising specs. If missing or inconsistent, reconcile it via `{{skill:myspec-setup}}` first.
3. Never revise a `finished` or `discarded` spec, its tree, inspections, or completion entry. Any change that can impact a finished spec—even a bugfix or behavior-preserving refactor—requires a new numbered spec; resuming the subject of a discarded spec also requires a new spec.
4. For every newly saved spec, append `{"id":"<folder>","status":"proposed","completionInspection":null}` to `manifest.json` in the same task (re-reading before writing and preserving all other entries/fields). Revising a `proposed` or `active` spec preserves its status.
5. Discard a `proposed` spec only when the developer explicitly decides it will not be implemented: run `myspec <id> discard` (or change only that entry to `"status":"discarded"` with `completionInspection: null`), keeping the folder and `spec.md`. An `active` spec is not discarded; the developer first decides what to do with the started implementation.

## As-Is Specs

Write every `proposed` or `active` spec as a standalone, as-is description of the work it currently requires:
- Describe only current required behavior. Remove obsolete context, scope, assumptions, and criteria when revising, and never leave comparisons ("previously", "now", "instead of", "changed from") in the body.
- Keep stable AC IDs when revising: rewrite surviving ACs as-is, drop obsolete ones without renumbering or reusing their IDs.
- Put context on earlier revisions or another spec changed by this one only in an optional closing `## Revision History` (date, what changed, concrete reason, folder ID). Omit it unless needed; the body must stand alone without it.
- Finished and discarded specs are frozen and never rewritten.

## Review Across Specs

Before creating or revising any spec, use the reconciled manifest to account for every other spec, including others being drafted or revised in the same task. Compare the requested scope and each outcome in both directions: what the other specs already cover or will replace, and what this change would duplicate, conflict with, or make obsolete in them.

- Review the scope and criteria of every proposed, active, and finished spec. Use `myspec <spec-id> criteria` to find criteria, `myspec <spec-id> criteria <N>` for the full scenario, and `myspec <spec-id> read` for scope and dependencies. Compare actual preconditions and outcomes wherever behavior may overlap. Discarded specs are historical context and provide no coverage.
- Keep each required outcome in the spec responsible for delivering it. For partial overlap, write only the additional or changed outcome and cite the other spec and criterion in Scope when it is a prerequisite. For finished work, confirm the behavior still applies and prescribe any change in a new numbered spec.
- When a proposed or active spec supersedes pending work, reconcile both specs in the same task within the developer's authorized scope. Remove duplicate or obsolete requirements from the affected specs, including stale scope and assumptions. Preserve outcomes needed before a later change ships and state the implementation order when it matters. A proposal alone does not establish precedence or delivery. If ownership, intended order, or a change to another spec needs a decision, show the affected spec and criterion IDs and resolve it with the developer before saving the conflicting change.
- If the request is fully covered, point to the existing spec and criteria and skip creating another spec. If reconciliation leaves an existing spec with no independent work, apply the lifecycle rules above. For affected specs with a file tree or inspection, flag which artifacts need review against the revised criteria.

## Workflow

1. Read the request, relevant repository context, approved guidance, and `my-specs/metrics/` (when present, via `myspec metric -f`) to know applicable gates. Review the change across specs as described above, even for a revision to a single criterion.
2. Ask focused questions only for material ambiguities that substantially alter scope or observable behavior; otherwise record conservative assumptions.
3. For a new spec, choose a concise kebab-case name and assign the next zero-padded three-digit prefix (`001`, `002`, ...) unused by any folder in `my-specs/specs/` or entry in `manifest.json`. For a revision, use the existing folder and preserve its status.
4. Before saving, check the resulting set for testability, as-is wording, consistency with approved guidance, and duplicate or obsolete requirements. Use [assets/spec-template.md](assets/spec-template.md) for new specs.
5. Save each affected `spec.md` and register any new specs in `manifest.json`. Report the changed paths, criteria moved or removed, dependencies, and recorded assumptions.

## Acceptance Criteria Rules

- Acceptance criteria in `spec.md` are the single source of truth for change-specific observable behavior. Cover every required outcome or measurable target introduced by this spec, including those mentioned in Summary, Scope, or Assumptions. Use the criterion IDs in the file tree, implementation evidence, and inspections.
- Write every criterion as a BDD scenario with a stable ID (`AC-01`, `AC-02`, ...), concrete `Given` preconditions, one `When` action/event, and verifiable `Then` (and `And`) outcomes with concrete inputs, values, state effects, or units/thresholds. Avoid vague phrasing ("works correctly"). No Gherkin runner or specific test naming is required.
- Separate distinct success, rejection, permission, boundary, and data-integrity outcomes into distinct criteria.
- Enforce approved coding practices, general guidelines, architecture rules, and metric gates directly from their source documents. Compare each draft AC with those sources and keep only the scenario's change-specific outcome. Cite inherited rules when needed for context and surface conflicts with approved guidance for resolution.
- Describe outcomes, not implementation plans; do not invent product behavior beyond the request.
