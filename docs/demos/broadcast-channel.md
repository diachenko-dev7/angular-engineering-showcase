# BroadcastChannel coordination

## Overview

This demo coordinates multiple browser tabs through the BroadcastChannel API. Angular owns the UI, while BroadcastChannelService turns browser messages into an RxJS stream and exposes signal-based peer and leader state.

## Problem

Separate tabs normally have isolated JavaScript heaps and component state. A collaboration surface, multi-tab status indicator, or single-tab coordinator therefore needs an explicit cross-context transport. Polling localStorage would add synchronization noise and storage-event edge cases, while direct browser API calls in a component would make lifecycle and testing concerns harder to isolate.

The demo makes this concrete: a message sent in one tab appears in the other tabs, and the current set of tabs is used to select a leader. Heartbeats also let a tab disappear from the peer list after it stops responding.

## Approach

[BroadcastChannelService](../../apps/broadcast-channel-demo/src/app/broadcast-channel.service.ts) creates one channel named angular-engineering-showcase and one stable UUID per tab. Incoming MessageEvent values are passed to accept, which refreshes the peer map and forwards only chat messages through an RxJS Subject. Heartbeats remain protocol traffic and do not appear in the chat list.

The service sends a heartbeat every 1.5 seconds and removes peers whose last heartbeat is older than five seconds. The peers computed signal sorts the current peer IDs; leaderId selects the first ID, and isLeader compares it with the local client ID. This is deterministic for the live peer set, but it is intentionally a small demo protocol rather than a consensus algorithm.

[App](../../apps/broadcast-channel-demo/src/app/app.ts) subscribes to messages$ with takeUntilDestroyed, prepends messages, and keeps the last eight entries. It calls post for local sends, while the shared [demo shell](../../libs/shared/demo-shell/src/lib/demo-shell/demo-shell.ts) and [metric cards](../../libs/shared/ui/src/lib/metric-card/metric-card.ts) provide presentation only.

## Trade-offs

- The service boundary keeps browser transport and cleanup out of the component. RxJS is a natural fit for an event stream, while signals are convenient for current peer and leader state.
- BroadcastChannel avoids polling and serializes messages between same-origin contexts, but it is limited to supported browsers and the same origin. This implementation reports unsupported status; it does not provide a fallback transport.
- Heartbeat TTLs make stale peers disappear without a server, but they are timing heuristics. A suspended tab, delayed event loop, or temporarily throttled page can be removed and later re-added. The lowest UUID is a deterministic leader choice, not a lease or failover guarantee.
- The channel and interval are closed in ngOnDestroy, and the component subscription is scoped to the component lifetime. There is still no message schema validation, retry, persistence, authentication, or conflict handling.
- Each local send is accepted immediately and then posted to other tabs. BroadcastChannel does not deliver a message back to its sender, so this gives responsive local UI without duplicate self-delivery.

## Key Takeaways

- Put a browser transport behind a lifecycle-aware Angular service.
- Use RxJS for discrete incoming events and signals for derived current state.
- Treat leader election over an eventually changing peer list as coordination, not distributed consensus.
- Define and filter protocol messages so operational heartbeats do not leak into product UI.

## Interview Discussion

1. **Why use BroadcastChannel instead of localStorage polling?**
   BroadcastChannel is an event-based same-origin transport and avoids polling loops and storage serialization. A fallback would still be needed for unsupported environments.

2. **How is the leader selected?**
   The service sorts live peer IDs and chooses the lowest one, including the local ID. It is deterministic but has no lease, term, or acknowledgement protocol.

3. **What happens when a tab closes?**
   It stops sending heartbeats; after five seconds, another tab removes it from the peer map. A suspended tab can produce the same result.

4. **What would you change for production coordination?**
   Validate message payloads, define an explicit election/lease protocol, handle capability fallback, and add tests with a mocked channel and controllable clock.
