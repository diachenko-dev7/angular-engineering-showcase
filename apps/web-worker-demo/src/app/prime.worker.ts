import { countPrimes } from '@showcase/utils';

addEventListener('message', ({ data }: MessageEvent<{ limit: number }>) => {
  const startedAt = performance.now();
  const primes = countPrimes(data.limit);
  postMessage({ primes, durationMs: performance.now() - startedAt });
});
