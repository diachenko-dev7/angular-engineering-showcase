# Angular performance patterns

## Overview

This demo is a discussion-oriented model of performance budgeting. It uses an OnPush root component, immutable readonly rows, signals, and a toggleable panel to illustrate which features might stay on an initial path and which might be deferred.

## Problem

Performance work starts with deciding what belongs on the critical path. A dashboard can become slow when charts, timelines, admin tools, or rich editors are loaded and rendered even when the user does not need them. Without a budget and an explicit loading strategy, bundle cost and rendering work grow as features accumulate.

The demo uses a small feature-cost table to make that decision visible. It is not a benchmark and does not pretend that the displayed kilobyte values came from a build analyzer.

## Approach

[App](../../apps/performance-demo/src/app/app.ts) sets ChangeDetectionStrategy.OnPush and stores a readonly FeatureRow array in a signal. totalCost and deferredCost are computed from the rows. The [template](../../apps/performance-demo/src/app/app.html) renders the table with stable row tracking and toggles showDeferred to display an illustrative panel.

The rows label the dashboard shell as eager, the chart panel as defer until visible, the audit timeline as a lazy route, and admin tools as a role-based split. Those labels are architectural prompts, not implemented mechanisms: this app has no lazy routes, dynamic imports, Angular @defer block, or measured bundle report.

## Trade-offs

- OnPush plus signal-driven state gives a clear change-detection model and avoids treating every update as a reason to scan unrelated state. The actual component tree here is intentionally small, so no benchmark follows from that choice.
- Immutable readonly rows make derived totals predictable, but immutable updates can create new arrays and objects. For large data sets, identity strategy and normalization matter.
- A feature budget helps teams discuss priorities, but the displayed costs are illustrative. Real decisions need build output, profiling, network conditions, and user journeys.
- A real lazy route or deferred view can reduce initial work while adding loading states, chunk requests, prefetch decisions, and failure handling. The current toggle only changes visibility after the application has already loaded.
- Role-based splitting can reduce exposure and initial cost, but it must not replace authorization. Server-side access control remains mandatory.

## Key Takeaways

- Performance architecture begins with critical-path decisions, not a single Angular flag.
- OnPush and signals support predictable update boundaries, but they do not automatically split bundles or make expensive work cheap.
- Distinguish an illustrative budget from a measured performance result.
- Lazy loading and defer boundaries need UX, error, and prefetch policies as well as syntax.

## Interview Discussion

1. **Does this demo actually lazy-load the chart panel?**
   No. It toggles an already available section. The row labels describe candidate strategies for a real implementation.

2. **What does OnPush contribute here?**
   It makes the component rely on input identity, events, and signal notifications rather than broad default checks. The small demo has no benchmark proving an improvement.

3. **How would you validate the budget?**
   Inspect production build chunks, measure route and interaction timing with realistic devices, and compare the results against user-critical journeys.

4. **When is @defer preferable to a lazy route?**
   When the expensive UI belongs to the same route but can wait for visibility or idle time. A route split is preferable when navigation and ownership boundaries are clearer.
