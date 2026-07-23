import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';

interface FeatureRow {
  readonly name: string;
  readonly cost: number;
  readonly pattern: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoShellComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly rows = signal<readonly FeatureRow[]>([
    { name: 'Dashboard shell', cost: 18, pattern: 'eager critical path' },
    { name: 'Chart panel', cost: 46, pattern: 'defer until visible' },
    { name: 'Audit timeline', cost: 31, pattern: 'lazy route' },
    { name: 'Admin tools', cost: 64, pattern: 'role based split' },
  ]);
  protected readonly showDeferred = signal(false);
  protected readonly totalCost = computed(() => this.rows().reduce((sum, row) => sum + row.cost, 0));
  protected readonly deferredCost = computed(() => this.rows().filter((row) => row.pattern.includes('defer') || row.pattern.includes('lazy')).reduce((sum, row) => sum + row.cost, 0));
}
