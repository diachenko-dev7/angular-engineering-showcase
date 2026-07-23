# ADR 0002: Wrap browser APIs behind Angular boundaries

## Status

Accepted.

## Context

Browser APIs are powerful but can make Angular components hard to test and unsafe for SSR if they are accessed directly.

## Decision

Wrap browser APIs in services or explicit ports before using them from components.

## Consequences

- Components stay small and focused on UI state.
- Browser-only behavior can be guarded or mocked.
- The code is easier to discuss in interviews because the boundary is visible.
