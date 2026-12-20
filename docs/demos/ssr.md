# SSR and browser boundary

## Overview

This demo configures Angular server rendering with a Node/Express entry point, prerender rendering for all routes, client hydration with event replay, and explicit platform checks around browser-only state.

## Problem

Server rendering executes application code where browser globals such as window, document, and navigator do not exist. Hydration then has to attach client behavior to server-produced markup without introducing avoidable mismatches or losing early user interaction. Unchecked browser access can therefore fail the server request, while careless client initialization can make hydration unreliable.

The demo focuses on this boundary: it displays whether the current render is server or browser, reports whether browser APIs are safe to use, and increments a client-only event counter after hydration.

## Approach

[app.config.server.ts](../../apps/ssr-demo/src/app/app.config.server.ts) merges the browser configuration with provideServerRendering(withRoutes(serverRoutes)). [app.routes.server.ts](../../apps/ssr-demo/src/app/app.routes.server.ts) marks the wildcard route as RenderMode.Prerender. The project configuration points Angular's application builder at main.server.ts and server.ts with outputMode server.

[server.ts](../../apps/ssr-demo/src/server.ts) creates an Express app, serves the browser output with a one-year max-age, and delegates remaining requests to AngularNodeAppEngine. main.server.ts bootstraps the same App with the server config.

[app.config.ts](../../apps/ssr-demo/src/app/app.config.ts) enables provideClientHydration(withEventReplay()). In [App](../../apps/ssr-demo/src/app/app.ts), isPlatformServer and isPlatformBrowser derive guarded render state from PLATFORM_ID. The browser-only action is protected by canUseBrowserApis, while the clientEventCount signal starts at zero in either environment.

## Trade-offs

- SSR/prerender can improve first response and indexing for suitable pages, but it adds a server build, Node runtime, deployment concerns, and a second execution environment to test.
- PLATFORM_ID checks make this component safe for its demonstrated boundary, but they should not become scattered conditionals. A service or platform abstraction is preferable when many features need browser APIs.
- Event replay helps preserve early interactions during hydration, but it adds client-side coordination and does not make arbitrary non-deterministic initialization safe.
- The server serves static browser assets with a long cache lifetime. Hashed production assets make that reasonable, but HTML and cache headers still need an explicit deployment policy.
- The demo has no data fetching, TransferState, authentication, or route parameters. It demonstrates configuration and a small state boundary rather than a complete SSR data architecture.

## Key Takeaways

- Every SSR feature needs a clear server/client ownership model.
- Guard browser-only behavior at the boundary, before touching browser globals.
- Hydration is a protocol between server markup and client initialization, not just a performance switch.
- Server rendering changes deployment and testing requirements as well as Angular code.

## Interview Discussion

1. **What does provideClientHydration do here?**
   It enables the client to reuse server-rendered markup, and withEventReplay captures eligible early events for replay during hydration.

2. **Why use isPlatformBrowser instead of reading window directly?**
   The platform check works in both server and browser execution contexts and prevents server evaluation of browser-only code.

3. **What is the render mode in this demo?**
   The wildcard server route is configured for prerender, while the build still includes a Node/Express server entry. It is not a demonstration of dynamic data fetching.

4. **What would you add for SSR data?**
   Define a server-safe data service, decide what can be transferred to the client, prevent duplicate requests during hydration, and test both server and browser paths.
