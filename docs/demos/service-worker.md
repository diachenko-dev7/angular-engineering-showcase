# Service Worker cache strategies

## Overview

This demo uses a custom Service Worker and the Cache API to show cache-first handling for selected static assets, network-first handling for navigations, and a dedicated offline fallback document.

## Problem

A web application needs different failure behavior for different resource types. Static JavaScript, CSS, and icons can often be reused from a cache, while a navigation should try to show fresh content and only fall back when the network is unavailable. Without an explicit strategy, offline behavior is either absent or accidentally inconsistent.

The demo makes those choices visible and provides controls for registering the worker and clearing caches before repeating an offline test.

## Approach

[demo-sw.js](../../apps/service-worker-demo/public/demo-sw.js) derives its scope path from self.registration.scope and pre-caches the scope root, index.html, and offline.html during install. It calls skipWaiting during install and clients.claim during activation, so the worker can take control quickly in a demo session.

For fetch events, navigation requests use networkFirst: fetch first, cache a successful response clone, and on failure return the cached request or offline.html. Requests ending in .css, .js, or .ico use cacheFirst: return a cached response when present, otherwise fetch and cache the response. Other requests are left to the browser.

[App](../../apps/service-worker-demo/src/app/app.ts) deliberately registers the worker only when the user clicks the button. It exposes navigator.onLine, a registration state, and a strategy log, and clearCaches deletes the Cache Storage entries on the origin. The public [offline.html](../../apps/service-worker-demo/public/offline.html) is a standalone fallback, not an Angular route.

## Trade-offs

- Per-resource strategies make intent explicit and keep the worker small, but the URL suffix rules are narrow. APIs, fonts, images, opaque responses, and cache invalidation policies are not covered.
- networkFirst favors freshness for navigation but can delay a page while the network times out. cacheFirst improves repeat loads but can serve stale assets unless cache names are versioned and old caches are removed.
- skipWaiting and clients.claim improve demo feedback, but immediate activation can replace an older worker while a page is still using its assumptions. Production updates often use a user-visible update flow.
- The worker is not registered at startup, and browser support/security-context requirements still apply. The UI instructs the user to build and serve the production app before testing offline behavior.
- clearCaches removes all Cache Storage entries on the origin, not only this demo's cache. That is convenient for a controlled demo reset but too broad for a shared production origin.

## Key Takeaways

- Service Worker design is primarily a resource-specific failure and freshness policy.
- Cache invalidation and update activation are part of the architecture, not implementation details to defer.
- A fallback document can work without Angular booting, which is useful when the application bundle itself is unavailable.
- navigator.onLine is only a connectivity hint; the fetch result remains the source of truth for request success.

## Interview Discussion

1. **Why use network-first for navigation?**
   Navigations should prefer fresh HTML when available and use a cached page or offline.html only after a network failure.

2. **What is missing from this cache design?**
   It lacks response validation, cache version cleanup, API/data rules, expiration limits, and error handling around cache writes.

3. **Why is the offline page plain HTML?**
   It can be served even when the Angular bundle is not available, so it avoids depending on the application runtime.

4. **What risk does clearCaches have?**
   It deletes every cache visible to the origin. A production implementation should namespace and delete only caches it owns.
