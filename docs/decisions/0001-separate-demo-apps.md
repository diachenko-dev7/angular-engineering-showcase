# ADR 0001: Separate Nx apps for demos

## Status

Accepted.

## Context

The showcase should work as a resume link and as interview material. A single Angular app with many routes would be simpler, but it would make SSR, PWA, Service Worker, and Worker examples less isolated.

## Decision

Use one main `showcase` application and separate Angular applications for each demo.

## Consequences

- Each demo can have its own build/runtime assumptions.
- The main app stays focused on discovery and explanation.
- Shared UI and metadata are extracted into libraries to avoid visual drift.
- Running every demo requires separate `nx serve` commands or a future orchestration script.
