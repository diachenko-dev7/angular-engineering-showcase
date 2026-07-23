import { Injectable, computed, effect, signal } from '@angular/core';

export interface CartItem {
  readonly id: number;
  readonly name: string;
  readonly price: number;
  readonly quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartSignalStore {
  private readonly itemsSignal = signal<readonly CartItem[]>([
    { id: 1, name: 'Angular architecture review', price: 120, quantity: 1 },
    { id: 2, name: 'Performance audit', price: 80, quantity: 2 },
  ]);

  readonly items = this.itemsSignal.asReadonly();
  readonly itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.price * item.quantity, 0));
  readonly discount = computed(() => (this.subtotal() > 250 ? 35 : 0));
  readonly total = computed(() => this.subtotal() - this.discount());
  readonly auditTrail = signal<readonly string[]>([]);

  constructor() {
    effect(() => {
      this.auditTrail.update((events) => [`Total recalculated: $${this.total()}`, ...events].slice(0, 4));
    });
  }

  increment(id: number): void {
    this.itemsSignal.update((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    );
  }

  decrement(id: number): void {
    this.itemsSignal.update((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item)),
    );
  }
}
