# PWA install and app-shell UX

## Overview

This demo implements the installability-facing part of a Progressive Web App: a linked web manifest, standalone display metadata, theme colors, and conditional handling of the browser beforeinstallprompt event.

## Problem

Installability is a product and platform contract, not just a button. A browser may expose an install prompt only when the page satisfies browser-specific requirements and user-agent heuristics. Showing an install control unconditionally creates a misleading experience, and describing a page as offline-capable without a Service Worker overstates what it can do.

The demo addresses that UX boundary by showing whether an install prompt was actually captured and by pairing its offline note with the separate Service Worker demo.

## Approach

[manifest.webmanifest](../../apps/pwa-demo/public/manifest.webmanifest) defines the application name, short name, start URL, scope, standalone display mode, colors, description, and a favicon icon. [index.html](../../apps/pwa-demo/src/index.html) links the manifest and sets the theme-color metadata.

[App](../../apps/pwa-demo/src/app/app.ts) listens for beforeinstallprompt, prevents the browser's immediate prompt, stores the event in a local typed interface, and enables the Install app button only after the event arrives. install calls prompt when available and then clears the visible availability state. displayMode is computed once with matchMedia('(display-mode: standalone)'). The checklist is static copy that distinguishes manifest/app-shell concerns from the offline implementation.

## Trade-offs

- Deferring the prompt lets the product choose when to ask, but the browser event is optional and user-agent dependent. The UI correctly starts with the button disabled.
- A minimal manifest and favicon are enough to demonstrate metadata, but production installability also depends on deployment context, HTTPS, icons, response headers, and browser-specific criteria.
- standalone display improves app-like presentation, while users lose some browser chrome and navigation affordances. The product still needs a clear escape path and deep-link handling.
- The implementation does not register a Service Worker; its offline strategy is documented as a pairing with service-worker-demo. The PWA page itself must not be described as offline-ready.
- There is no appinstalled handling, userChoice inspection, prompt error path, listener cleanup, or reactive media-query update. These are reasonable additions when the install flow becomes a product feature.

## Key Takeaways

- Treat installability as a capability that must be detected, not assumed.
- Manifest metadata, install UX, and offline caching are related but separate concerns.
- Avoid fake install buttons and avoid claiming offline support without a Service Worker strategy.
- Browser events with non-standard typings should have a narrow, explicit boundary.

## Interview Discussion

1. **Why preventDefault on beforeinstallprompt?**
   It stores the event so the application can trigger the prompt from an intentional user action instead of relying on the browser's immediate prompt.

2. **Does the manifest make the app offline-capable?**
   No. It describes install and display metadata. Offline behavior requires a Service Worker or another explicit caching mechanism.

3. **Why is displayMode only computed once?**
   The demo needs an initial metric only. A production shell could subscribe to a matchMedia change event and update state when display mode changes.

4. **What should a robust install flow add?**
   Handle appinstalled, inspect the prompt outcome, reset state on dismissal, and account for browsers that never expose beforeinstallprompt.
