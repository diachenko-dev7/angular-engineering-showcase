import { Component } from '@angular/core';
import { DemoCardComponent, MetricCardComponent } from '@showcase/ui';
import { DEMOS, FEATURED_DEMOS } from '@showcase/models';

@Component({
  imports: [DemoCardComponent, MetricCardComponent],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly demos = DEMOS;
  protected readonly featuredDemos = FEATURED_DEMOS;
  protected readonly categories = new Set(DEMOS.map((demo) => demo.category)).size;
}
