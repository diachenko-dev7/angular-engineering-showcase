import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';

@Component({
  imports: [DemoShellComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly renderedOn = isPlatformServer(this.platformId) ? 'server' : 'browser';
  protected readonly canUseBrowserApis = isPlatformBrowser(this.platformId);
  protected readonly clientEventCount = signal(0);
  protected readonly boundarySummary = computed(() =>
    this.canUseBrowserApis ? 'Browser APIs are available after hydration.' : 'Server render avoids browser globals.',
  );

  protected trackClientEvent(): void {
    if (this.canUseBrowserApis) {
      this.clientEventCount.update((count) => count + 1);
    }
  }
}
