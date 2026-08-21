export type DemoCategory =
  | 'Browser API'
  | 'Angular Core'
  | 'Platform'
  | 'Architecture'
  | 'Quality'
  | 'Graphics';

export interface DemoMetadata {
  readonly slug: string;
  readonly title: string;
  readonly category: DemoCategory;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly appName: string;
  readonly localPort: number;
  readonly deployedPath: string;
  readonly sourcePath: string;
}

export const DEMOS: readonly DemoMetadata[] = [
  {
    slug: 'broadcast-channel',
    title: 'BroadcastChannel coordination',
    category: 'Browser API',
    summary: 'Cross-tab messaging with a service abstraction, RxJS stream, and deterministic leader election.',
    highlights: ['Service abstraction', 'RxJS wrapper', 'Leader election', 'Multi-tab UI'],
    appName: 'broadcast-channel-demo',
    localPort: 4201,
    deployedPath: 'broadcast-channel-demo/',
    sourcePath: 'apps/broadcast-channel-demo/src/app',
  },
  {
    slug: 'web-worker',
    title: 'Web Worker performance',
    category: 'Browser API',
    summary: 'Compare blocking CPU work with an isolated worker implementation and visible timing metrics.',
    highlights: ['Heavy calculation', 'Before/after timing', 'Worker boundary', 'Responsive UI'],
    appName: 'web-worker-demo',
    localPort: 4202,
    deployedPath: 'web-worker-demo/',
    sourcePath: 'apps/web-worker-demo/src/app',
  },
  {
    slug: 'service-worker',
    title: 'Service Worker cache strategies',
    category: 'Platform',
    summary: 'Register a custom service worker, simulate offline behavior, and inspect cache-first/network-first decisions.',
    highlights: ['Cache-first assets', 'Network-first data', 'Offline fallback', 'Registration status'],
    appName: 'service-worker-demo',
    localPort: 4203,
    deployedPath: 'service-worker-demo/',
    sourcePath: 'apps/service-worker-demo/src/app',
  },
  {
    slug: 'signals',
    title: 'Signals state store',
    category: 'Angular Core',
    summary: 'A small signal store with computed state and effects, shown next to an RxJS equivalent.',
    highlights: ['Signal store', 'computed', 'effect', 'RxJS comparison'],
    appName: 'signals-demo',
    localPort: 4204,
    deployedPath: 'signals-demo/',
    sourcePath: 'apps/signals-demo/src/app',
  },
  {
    slug: 'pwa',
    title: 'PWA install experience',
    category: 'Platform',
    summary: 'Manifest, install prompt handling, offline-ready UX notes, and app-shell thinking.',
    highlights: ['Manifest', 'Install prompt', 'App shell', 'Offline UX'],
    appName: 'pwa-demo',
    localPort: 4205,
    deployedPath: 'pwa-demo/',
    sourcePath: 'apps/pwa-demo/src/app',
  },
  {
    slug: 'ssr',
    title: 'SSR and hydration boundary',
    category: 'Platform',
    summary: 'Angular SSR app that explains server/client boundaries and browser-only guards.',
    highlights: ['SSR config', 'Hydration boundary', 'Platform checks', 'Transfer-ready design'],
    appName: 'ssr-demo',
    localPort: 4206,
    deployedPath: 'ssr-demo/',
    sourcePath: 'apps/ssr-demo/src/app',
  },
  {
    slug: 'performance',
    title: 'Angular performance patterns',
    category: 'Architecture',
    summary: 'Lazy UI ideas, OnPush-friendly immutable data, and deferrable view talking points.',
    highlights: ['OnPush mindset', 'Deferred content', 'Stable inputs', 'Bundle notes'],
    appName: 'performance-demo',
    localPort: 4207,
    deployedPath: 'performance-demo/',
    sourcePath: 'apps/performance-demo/src/app',
  },
  {
    slug: 'forms-architecture',
    title: 'Typed forms architecture',
    category: 'Architecture',
    summary: 'Typed reactive forms with reusable validation messages and a submit view-model boundary.',
    highlights: ['Typed forms', 'Validation strategy', 'View-model mapping', 'Reusable controls'],
    appName: 'forms-architecture-demo',
    localPort: 4208,
    deployedPath: 'forms-architecture-demo/',
    sourcePath: 'apps/forms-architecture-demo/src/app',
  },
  {
    slug: 'testing',
    title: 'Testing browser abstractions',
    category: 'Quality',
    summary: 'Examples of isolating browser APIs behind ports so services and components stay testable.',
    highlights: ['Mockable ports', 'Component tests', 'Service tests', 'Risk-based coverage'],
    appName: 'testing-demo',
    localPort: 4209,
    deployedPath: 'testing-demo/',
    sourcePath: 'apps/testing-demo/src/app',
  },
  {
    slug: 'pixi-particles',
    title: 'PixiJS particle field',
    category: 'Graphics',
    summary:
      'Fullscreen PixiJS 7 field with a ParticleContainer, object pool, spatial grid, mouse forces, and Reynolds boids.',
    highlights: ['ParticleContainer', 'Object pool', 'Spatial grid', 'Boids'],
    appName: 'pixi-particles-demo',
    localPort: 4210,
    deployedPath: 'pixi-particles-demo/',
    sourcePath: 'apps/pixi-particles-demo/src',
  },
];

export const FEATURED_DEMOS = DEMOS.slice(0, 6);
