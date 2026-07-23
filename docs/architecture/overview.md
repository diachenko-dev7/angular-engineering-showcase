# Architecture Overview

The showcase uses an integrated Nx workspace with separate Angular applications for each demo. This keeps each example independently runnable while preserving one shared design language and metadata model.

```mermaid
flowchart TD
  showcase["showcase app"] --> metadata["shared models"]
  showcase --> ui["shared UI"]
  broadcast["broadcast-channel-demo"] --> shell["shared demo shell"]
  worker["web-worker-demo"] --> shell
  sw["service-worker-demo"] --> shell
  signals["signals-demo"] --> shell
  pwa["pwa-demo"] --> shell
  ssr["ssr-demo"] --> shell
  shell --> ui
  shell --> metadata
```

## Boundaries

- `apps/*` own demo-specific behavior and copy.
- `libs/shared/ui` owns reusable presentation components.
- `libs/shared/demo-shell` owns the consistent demo page layout.
- `libs/shared/models` owns the portfolio metadata contract.
- `libs/shared/utils` owns pure helpers used by demos and tests.

## Design principle

Every browser capability is treated as an infrastructure boundary. Components orchestrate state and UI, while services or small ports wrap APIs like BroadcastChannel, Worker, Service Worker, localStorage, and time.
