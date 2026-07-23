export interface BrowserCapability {
  readonly name: string;
  readonly supported: boolean;
  readonly note: string;
}

export function getBrowserCapabilities(): readonly BrowserCapability[] {
  const nav = globalThis.navigator;
  return [
    {
      name: 'BroadcastChannel',
      supported: typeof globalThis.BroadcastChannel !== 'undefined',
      note: 'Cross-tab communication without localStorage polling.',
    },
    {
      name: 'Worker',
      supported: typeof globalThis.Worker !== 'undefined',
      note: 'Move CPU-bound work away from the main thread.',
    },
    {
      name: 'ServiceWorker',
      supported: Boolean(nav && 'serviceWorker' in nav),
      note: 'Runtime cache control and offline fallbacks.',
    },
  ];
}

export function measureSync<T>(label: string, work: () => T): { readonly label: string; readonly durationMs: number; readonly result: T } {
  const startedAt = performance.now();
  const result = work();
  return { label, result, durationMs: performance.now() - startedAt };
}

export function countPrimes(limit: number): number {
  let count = 0;
  for (let candidate = 2; candidate <= limit; candidate += 1) {
    let prime = true;
    for (let divisor = 2; divisor * divisor <= candidate; divisor += 1) {
      if (candidate % divisor === 0) {
        prime = false;
        break;
      }
    }
    if (prime) {
      count += 1;
    }
  }
  return count;
}

export function formatDuration(durationMs: number): string {
  return `${durationMs.toFixed(1)} ms`;
}
