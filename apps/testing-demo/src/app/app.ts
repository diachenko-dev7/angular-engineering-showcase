import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';
import { DraftService } from './browser-ports';

@Component({
  imports: [DemoShellComponent, FormsModule, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly drafts = inject(DraftService);

  protected draft = 'Browser APIs stay behind ports';
  protected readonly savedPayload = signal('');

  protected save(): void {
    this.savedPayload.set(this.drafts.save(this.draft));
  }
}
