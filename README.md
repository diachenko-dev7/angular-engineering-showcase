# Angular Engineering Showcase

A polished Nx monorepo with production-oriented Angular examples for portfolio reviews and architecture interviews.

The project is intentionally structured as one main `showcase` app plus independent demo applications. Each demo focuses on a small, discussable engineering problem: browser API boundaries, Angular Signals, workers, service workers, PWA installability, SSR, performance, typed forms, and testing strategy.

## Demo apps

| App | What it demonstrates | Documentation | Run locally | Port |
| --- | --- | --- | --- |
| `showcase` | Portfolio landing page, demo matrix, architecture overview | [Architecture overview](docs/architecture/overview.md) | `npm start` | `4200` |
| `broadcast-channel-demo` | BroadcastChannel service abstraction, RxJS wrapper, leader election | [Demo guide](docs/demos/broadcast-channel.md) | `npm run start:broadcast` | `4201` |
| `web-worker-demo` | Heavy calculation before/after, main-thread vs worker boundary | [Demo guide](docs/demos/web-worker.md) | `npm run start:worker` | `4202` |
| `service-worker-demo` | Cache-first assets, network-first navigation, offline fallback | [Demo guide](docs/demos/service-worker.md) | `npm run start:service-worker` | `4203` |
| `signals-demo` | Signal store, `computed`, `effect`, RxJS comparison | [Demo guide](docs/demos/signals.md) | `npm run start:signals` | `4204` |
| `pwa-demo` | Manifest, install prompt handling, app-shell UX | [Demo guide](docs/demos/pwa.md) | `npm run start:pwa` | `4205` |
| `ssr-demo` | Angular SSR, platform guards, hydration-safe interaction | [Demo guide](docs/demos/ssr.md) | `npm run start:ssr` | `4206` |
| `performance-demo` | OnPush mindset, immutable state, deferred UI decisions | [Demo guide](docs/demos/performance.md) | `npm run start:performance` | `4207` |
| `forms-architecture-demo` | Typed reactive forms, validation strategy, command mapping | [Demo guide](docs/demos/forms-architecture.md) | `npm run start:forms` | `4208` |
| `testing-demo` | Browser API ports, mockable services, risk-based tests | [Demo guide](docs/demos/testing.md) | `npm run start:testing` | `4209` |
| `pixi-particles-demo` | PixiJS 7 ParticleContainer, object pool, spatial grid, mouse forces | [Demo guide](docs/demos/pixi-particles.md) | `npm run start:pixi` | `4210` |

Run every app at once:

```bash
npm run start:all
```

## Repository structure

```text
apps/
  showcase/
  broadcast-channel-demo/
  web-worker-demo/
  service-worker-demo/
  signals-demo/
  pwa-demo/
  ssr-demo/
  performance-demo/
  forms-architecture-demo/
  testing-demo/
  pixi-particles-demo/
libs/shared/
  ui/
  demo-shell/
  models/
  utils/
docs/
  architecture/
  decisions/
  gifs/
```

## Commands

```bash
npm install
npm start
npm run start:all
npm run lint
npm run test
npm run build
npm run build:pages
```

> Note: the workspace targets Angular 20.x so it runs on Node 20.19+. Newer Angular versions may require a newer Node runtime.

## GitHub Pages

The project is prepared for GitHub Pages project hosting:

```text
https://<github-user>.github.io/angular-engineering-showcase/
```

`npm run build:pages` builds all apps with GitHub Pages base paths and prepares a single artifact in `dist/pages`:

```text
dist/pages/
  index.html
  404.html
  broadcast-channel-demo/
  web-worker-demo/
  service-worker-demo/
  signals-demo/
  pwa-demo/
  ssr-demo/
  performance-demo/
  forms-architecture-demo/
  testing-demo/
  pixi-particles-demo/
```

The workflow in `.github/workflows/pages.yml` runs lint, builds the Pages artifact, uploads `dist/pages`, and deploys it with the official GitHub Pages action.

## Visual demos

GIFs are intentionally recorded from the real browser after visual verification. Expected files:

| Demo | GIF path | Capture scenario |
| --- | --- | --- |
| BroadcastChannel | `docs/gifs/broadcast-channel.gif` | Two tabs, message send, leader changes after closing a tab |
| Web Worker | `docs/gifs/web-worker.gif` | Main-thread run vs worker run while moving the slider |
| Service Worker | `docs/gifs/service-worker.gif` | Register worker, enable offline mode, reload to fallback |
| Signals | `docs/gifs/signals.gif` | Increment/decrement items and show computed/effect updates |
| PWA | `docs/gifs/pwa.gif` | Install prompt and standalone display mode where supported |
| SSR | `docs/gifs/ssr.gif` | Initial SSR page and browser-only event counter after hydration |

## Interview discussion topics

- Why browser APIs are wrapped in Angular services instead of called directly from components.
- When RxJS streams are a better fit than Signals, and when local signal state is simpler.
- How leader election works across browser tabs and what failure modes still exist.
- Why Web Workers need explicit message contracts and termination behavior.
- How Service Worker strategies differ for static assets, navigation, and API data.
- What belongs in SSR-safe code versus browser-only code.
- How to keep forms typed without leaking raw form state into application commands.
- How to test code that depends on time, storage, workers, or browser APIs.

## Quality bar

The examples are intentionally compact. The goal is readable architecture, not feature volume: each app has one scenario, one main abstraction, and UI copy that explains the trade-off.
