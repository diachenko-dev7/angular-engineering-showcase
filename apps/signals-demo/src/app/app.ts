import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';
import { CartSignalStore } from './cart-signal-store';

@Component({
  imports: [CommonModule, DemoShellComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly cartStore = inject(CartSignalStore);

  protected readonly store = this.cartStore;
  protected readonly signalSummary = computed(() => `${this.store.itemCount()} items / $${this.store.total()}`);

  private readonly rxItems = new BehaviorSubject(this.cartStore.items());
  protected readonly rxTotal$ = this.rxItems.pipe(
    map((items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0)),
  );

  protected increment(id: number): void {
    this.cartStore.increment(id);
    this.rxItems.next(this.cartStore.items());
  }

  protected decrement(id: number): void {
    this.cartStore.decrement(id);
    this.rxItems.next(this.cartStore.items());
  }
}
