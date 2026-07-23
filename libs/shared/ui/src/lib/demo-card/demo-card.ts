import { Component, input } from '@angular/core';
import { DemoMetadata } from '@showcase/models';

@Component({
  selector: 'aes-demo-card',
  templateUrl: './demo-card.html',
  styleUrl: './demo-card.scss',
})
export class DemoCardComponent {
  readonly demo = input.required<DemoMetadata>();

  protected demoHref(): string {
    const hostname = globalThis.location?.hostname ?? 'localhost';
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    return isLocal ? `http://localhost:${this.demo().localPort}` : this.demo().deployedPath;
  }

  protected linkLabel(): string {
    const hostname = globalThis.location?.hostname ?? 'localhost';
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    return isLocal ? 'Open local demo' : 'Open deployed demo';
  }
}
