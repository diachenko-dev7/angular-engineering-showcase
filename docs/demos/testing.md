# Testing browser abstractions

## Overview

This demo saves a draft to localStorage with a timestamp while keeping the component focused on input and presentation. It introduces ClockPort and StoragePort contracts alongside concrete browser adapters to make the browser-dependent work visible.

## Problem

Direct calls to localStorage and Date.now make tests depend on mutable browser state and wall-clock time. That creates nondeterministic assertions and makes failures harder to reproduce. Components also become harder to test when they own serialization and storage details.

The demo addresses the problem by moving serialization and browser calls into DraftService and showing the component only the save interaction and serialized result.

## Approach

[browser-ports.ts](../../apps/testing-demo/src/app/browser-ports.ts) declares abstract ClockPort and StoragePort contracts, then defines BrowserClockPort and LocalStoragePort adapters. DraftService injects the concrete adapters, serializes a value and savedAt pair, writes it under testing-demo-draft, and returns the same payload. Its load method reads the key and returns an empty string when nothing is stored.

[App](../../apps/testing-demo/src/app/app.ts) injects DraftService, binds draft with FormsModule, and stores the returned payload in a signal. The browser ports remain outside the component, and the shared [demo shell](../../libs/shared/demo-shell/src/lib/demo-shell/demo-shell.ts) displays the result.

The repository currently includes only a smoke test for component creation in [app.spec.ts](../../apps/testing-demo/src/app/app.spec.ts). The abstract ports are useful contracts, but DraftService does not inject ClockPort or StoragePort directly, so the current implementation does not yet demonstrate provider-token substitution through those abstractions.

## Trade-offs

- Isolating persistence and time in adapters makes the responsibilities easier to test and keeps the UI small.
- Injecting concrete adapters is simple, but it weakens the substitution story: tests must override BrowserClockPort and LocalStoragePort, or the service should inject abstract tokens/interfaces configured to those adapters.
- localStorage is synchronous, origin-scoped, string-only, and can throw for quota or privacy restrictions. The demo has no error or migration handling.
- Serializing the timestamp at the service boundary gives a stable payload shape, but it does not validate or version stored data.
- The smoke test proves the component can be instantiated; it does not prove deterministic timestamps, storage writes, load behavior, or failure handling. Those should be risk-based unit tests for the service and adapters.

## Key Takeaways

- Browser globals are infrastructure dependencies and should not be spread through UI code.
- A port is only useful for tests when the production dependency is injected through that port or token.
- Deterministic clocks and in-memory storage fakes make service tests fast and repeatable.
- Persistence needs an error, schema, and migration policy once it outlives a demo.

## Interview Discussion

1. **What should a DraftService unit test control?**
   It should replace the clock and storage, assert the exact serialized payload and key, and verify load behavior without touching real localStorage or wall-clock time.

2. **Are ClockPort and StoragePort active dependencies in the current code?**
   No. They are declared contracts, but DraftService injects BrowserClockPort and LocalStoragePort directly. The abstraction is therefore incomplete as a DI boundary.

3. **What can make localStorage.save fail?**
   Quota limits, privacy mode, disabled storage, serialization issues, or browser security policy. The service currently lets those errors propagate.

4. **How would you improve the design?**
   Provide injection tokens or use the abstract classes as DI tokens, bind browser adapters in app configuration, and add service tests with deterministic fakes.
