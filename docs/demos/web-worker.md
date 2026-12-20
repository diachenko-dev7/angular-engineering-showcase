# Web Worker performance boundary

## Overview

This demo compares the same prime-counting algorithm on the browser main thread and in a module Web Worker. Angular presents the controls and metrics; the pure countPrimes helper is shared by the component and worker.

## Problem

CPU-bound JavaScript runs on the main thread and competes with input, rendering, and Angular change detection. A long prime search can make the slider and page feel frozen even when the algorithm eventually produces the correct result. This matters for client-side parsing, image processing, cryptography, and other work that is expensive but independent of the UI.

The demo addresses the responsiveness problem rather than claiming that a worker makes the algorithm faster. It exposes the same limit and shows the measured duration for each execution boundary.

## Approach

[App](../../apps/web-worker-demo/src/app/app.ts) stores the limit, busy state, and last RunResult in signals. The main-thread path uses setTimeout to yield once before calling measureSync and countPrimes from [shared utils](../../libs/shared/utils/src/lib/utils.ts). The timeout only postpones the work; the calculation still blocks the main thread while it runs.

The worker path creates a module worker with new URL('./prime.worker', import.meta.url), posts the selected limit, and updates the result when a message arrives. [prime.worker.ts](../../apps/web-worker-demo/src/app/prime.worker.ts) runs the same pure helper and measures its own execution with performance.now. The component terminates the worker after a successful response. Both buttons are disabled while a run is marked busy, making the comparison easy to reproduce.

## Trade-offs

- A Worker keeps CPU work off the UI thread, so input and rendering can continue, but it introduces message serialization, a second execution context, and an explicit lifecycle.
- Creating one worker per run is easy to understand and prevents an idle worker from being retained. A production workload with repeated jobs would usually use a reusable worker or pool to amortize startup cost.
- The message contract is small and typed locally, but it has no runtime validation, error handler, cancellation protocol, timeout, or worker termination on failure.
- The main-thread result is intentionally comparable to the worker result. Its setTimeout is not an optimization; it demonstrates that scheduling a task later is different from moving it off-thread.
- The shared prime helper improves behavioral parity and testability, but the algorithm itself is deliberately simple. A worker is not a substitute for a better algorithm, batching, or server-side processing when those are more appropriate.

## Key Takeaways

- The relevant performance boundary is execution context, not merely when a callback starts.
- Keep worker messages small, explicit, and easy to validate.
- Share pure computation where possible, then choose the runtime boundary around responsiveness needs.
- Define failure and cancellation behavior before treating a worker abstraction as production-ready.

## Interview Discussion

1. **Why does setTimeout not solve the main-thread problem?**
   It yields before the calculation begins, but countPrimes still occupies the main thread until it finishes. A Worker provides a separate execution context.

2. **Why terminate the worker?**
   It releases the worker after the one-shot job and avoids retaining an execution context. A pool would be preferable for frequent jobs.

3. **What happens if the worker fails?**
   The current code has no onerror or timeout path, so busy can remain true and the worker may not be terminated. Production code should model errors and cancellation explicitly.

4. **How would you test the boundary?**
   Unit-test countPrimes and measureSync as pure helpers, then mock Worker to assert the posted limit, response handling, busy transitions, and termination.
