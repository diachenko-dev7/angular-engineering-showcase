import { Component, signal } from '@angular/core';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

@Component({
  imports: [DemoShellComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly installAvailable = signal(false);
  protected readonly displayMode = signal(this.getDisplayMode());
  protected readonly checklist = ['manifest linked', 'standalone display', 'theme color', 'offline UX copy'] as const;
  private deferredPrompt: BeforeInstallPromptEvent | undefined;

  constructor() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
      this.installAvailable.set(true);
    });
  }

  protected async install(): Promise<void> {
    await this.deferredPrompt?.prompt();
    this.installAvailable.set(false);
  }

  private getDisplayMode(): string {
    return window.matchMedia?.('(display-mode: standalone)').matches ? 'standalone' : 'browser';
  }
}
