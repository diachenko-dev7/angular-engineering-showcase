import { Component, signal } from '@angular/core';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';
import { countPrimes, formatDuration, measureSync } from '@showcase/utils';

interface RunResult {
  readonly mode: 'main thread' | 'worker';
  readonly primes: number;
  readonly durationMs: number;
}

@Component({
  imports: [DemoShellComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly limit = signal(150000);
  protected readonly busy = signal(false);
  protected readonly result = signal<RunResult | undefined>(undefined);
  protected readonly formatDuration = formatDuration;

  protected runOnMainThread(): void {
    this.busy.set(true);
    window.setTimeout(() => {
      const measured = measureSync('main thread', () => countPrimes(this.limit()));
      this.result.set({ mode: 'main thread', primes: measured.result, durationMs: measured.durationMs });
      this.busy.set(false);
    });
  }

  protected runInWorker(): void {
    if (typeof Worker === 'undefined') {
      return;
    }

    this.busy.set(true);
    const worker = new Worker(new URL('./prime.worker', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<{ primes: number; durationMs: number }>) => {
      this.result.set({ mode: 'worker', primes: data.primes, durationMs: data.durationMs });
      this.busy.set(false);
      worker.terminate();
    };
    worker.postMessage({ limit: this.limit() });
  }
}
