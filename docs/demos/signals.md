# Signals store versus RxJS stream

## Overview

This demo models a small shopping cart with Angular writable signals, computed derivations, and an effect-based audit trail. It also exposes a separate BehaviorSubject calculation so the UI can compare synchronous signal state with an RxJS stream.

## Problem

Angular applications often mix local state, derived values, side effects, and asynchronous streams. Using one mechanism for every kind of state can make data flow harder to read: a synchronous cart total does not need stream operators, while event sequences and async work may benefit from RxJS.

The demo keeps the comparison concrete. Quantity buttons update a cart, the discount and total update synchronously, and the audit trail records recalculations. The RxJS metric is intentionally shown beside the signal metric rather than presented as a migration claim.

## Approach

[CartSignalStore](../../apps/signals-demo/src/app/cart-signal-store.ts) owns an immutable readonly array signal. increment and decrement use update plus object spread, and decrement clamps quantity to at least one. itemCount, subtotal, discount, and total are computed signals. The discount is 35 when subtotal exceeds 250.

The store also creates an effect that reads total and prepends a short audit entry, retaining four entries. [App](../../apps/signals-demo/src/app/app.ts) injects the store and derives signalSummary with computed. For comparison, it initializes a BehaviorSubject from the current signal array and manually calls next after each button action; rxTotal$ then uses map and the async pipe.

The shared [demo shell](../../libs/shared/demo-shell/src/lib/demo-shell/demo-shell.ts) and [metric card](../../libs/shared/ui/src/lib/metric-card/metric-card.ts) are presentation dependencies, not part of the state comparison.

## Trade-offs

- Signals provide direct synchronous reads and fine-grained dependency tracking for local derived state. The store is small and easy to follow.
- The RxJS comparison is not automatically synchronized with the signal. If another code path changed the store without calling the component's increment/decrement methods, rxTotal$ would become stale. A real application should choose one source of truth or bridge it explicitly.
- Immutable array updates are predictable and fit signal change detection, but a large normalized entity state would need a more deliberate update strategy.
- effect is appropriate for the illustrative audit trail, but effects are not a general replacement for commands or state derivation. Logging, persistence, and cleanup semantics should be considered when side effects become more substantial.
- The demo has no async data source, cancellation, debouncing, or multicasting requirement. Those are cases where RxJS may be the clearer primary abstraction.

## Key Takeaways

- Use computed signals for synchronous values derived from signal state.
- Keep one authoritative state source when comparing Signals and RxJS.
- Treat effects as side-effect boundaries, not as a second way to calculate state.
- Choose RxJS when temporal composition and async stream semantics matter, not because every value must be observable.

## Interview Discussion

1. **Why is total a computed signal?**
   It is a pure synchronous derivation of the cart items and discount, so computed expresses the dependency without manual subscriptions.

2. **Is rxTotal$ a live mirror of the signal store?**
   Only for the two component methods that call rxItems.next. It is a deliberately manual comparison and can drift if the store changes elsewhere.

3. **What is the effect tracking?**
   It reads total, so it reruns when the underlying item or discount dependencies change and prepends an audit message.

4. **When would RxJS be preferable here?**
   For asynchronous cart synchronization, debounced user input, cancellation, retries, or combining event streams. For the local synchronous total, a computed signal is simpler.
