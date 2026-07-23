# GIF Capture Guide

Recommended tool on Windows: ScreenToGif. Any short MP4-to-GIF workflow is also fine.

## Naming convention

Use these exact filenames so README links stay stable:

| Demo | File |
| --- | --- |
| BroadcastChannel | `broadcast-channel.gif` |
| Web Worker | `web-worker.gif` |
| Service Worker | `service-worker.gif` |
| Signals | `signals.gif` |
| PWA | `pwa.gif` |
| SSR | `ssr.gif` |

## Capture setup

Start all demos when you want to capture several flows in one session:

```bash
npm run start:all
```

If a port is already busy, stop the individual dev server first or run only the app you want to capture.

## Capture list

1. `broadcast-channel-demo`: open `http://localhost:4201` in two tabs, send a message, then close the leader tab.
2. `web-worker-demo`: open `http://localhost:4202`, run main-thread calculation, then worker calculation, move the slider during both.
3. `service-worker-demo`: open `http://localhost:4203`, register the worker, toggle offline in DevTools, reload.
4. `signals-demo`: open `http://localhost:4204`, increment/decrement items and show computed/effect updates.
5. `pwa-demo`: open `http://localhost:4205`, trigger install prompt where supported, then show standalone mode.
6. `ssr-demo`: open `http://localhost:4206`, show initial page and click the browser-only event button.

## Capture quality

- Keep GIFs around 6-8 seconds.
- Crop browser chrome unless the URL matters for the demo.
- Prefer 1280px width or lower to keep file size reasonable.
- Save final GIFs directly in `docs/gifs/`.
