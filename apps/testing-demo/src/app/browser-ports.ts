import { Injectable, inject } from '@angular/core';

export abstract class ClockPort {
  abstract now(): number;
}

export abstract class StoragePort {
  abstract read(key: string): string | null;
  abstract write(key: string, value: string): void;
}

@Injectable({ providedIn: 'root' })
export class BrowserClockPort implements ClockPort {
  now(): number {
    return Date.now();
  }
}

@Injectable({ providedIn: 'root' })
export class LocalStoragePort implements StoragePort {
  read(key: string): string | null {
    return localStorage.getItem(key);
  }

  write(key: string, value: string): void {
    localStorage.setItem(key, value);
  }
}

@Injectable({ providedIn: 'root' })
export class DraftService {
  private readonly storage = inject(LocalStoragePort);
  private readonly clock = inject(BrowserClockPort);
  private readonly key = 'testing-demo-draft';

  save(value: string): string {
    const payload = JSON.stringify({ value, savedAt: this.clock.now() });
    this.storage.write(this.key, payload);
    return payload;
  }

  load(): string {
    return this.storage.read(this.key) ?? '';
  }
}
