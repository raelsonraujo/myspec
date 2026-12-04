# File Tree Annotations

## File Responsibilities

- `src/orders.ts` owns validation for every caller of the order service.

## Acceptance Criteria Coverage

- `AC-01` maps to `src/orders.ts`. Verify in `test/orders.test.ts` that invalid orders are never saved.

## Structural Decisions

- Keep validation at the order service boundary so every entry point is subject to the same checks.
