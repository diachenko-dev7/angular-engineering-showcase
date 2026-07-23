import { Component, signal } from '@angular/core';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';

@Component({
  imports: [DemoShellComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly registrationState = signal('not registered');
  protected readonly online = signal(navigator.onLine);
  protected readonly strategyLog = signal<readonly string[]>([
    'cache-first: static assets',
    'network-first: navigation requests',
    'offline fallback: offline.html',
  ]);

  constructor() {
    window.addEventListener('online', () => this.online.set(true));
    window.addEventListener('offline', () => this.online.set(false));
  }

  protected async registerWorker(): Promise<void> {
    if (!('serviceWorker' in navigator)) {
      this.registrationState.set('unsupported');
      return;
    }

    const workerUrl = new URL('demo-sw.js', document.baseURI);
    const registration = await navigator.serviceWorker.register(workerUrl);
    this.registrationState.set(registration.active ? 'active' : 'installed');
  }

  protected async clearCaches(): Promise<void> {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    this.strategyLog.update((log) => ['caches cleared for demo reset', ...log]);
  }
}
