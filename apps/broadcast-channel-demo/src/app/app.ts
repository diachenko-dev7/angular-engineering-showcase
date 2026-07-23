import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';
import { BroadcastChannelService, BroadcastDemoMessage } from './broadcast-channel.service';

@Component({
  imports: [DemoShellComponent, FormsModule, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly broadcast = inject(BroadcastChannelService);

  protected draft = 'Hello from another Angular tab';
  protected readonly messages = signal<BroadcastDemoMessage[]>([]);
  protected readonly channel = this.broadcast;

  constructor() {
    this.broadcast.messages$.pipe(takeUntilDestroyed()).subscribe((message) => {
      this.messages.update((messages) => [message, ...messages].slice(0, 8));
    });
  }

  protected send(): void {
    const text = this.draft.trim();
    if (!text) {
      return;
    }
    this.broadcast.post(text);
    this.draft = '';
  }
}
