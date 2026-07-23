import { Component, input } from '@angular/core';

@Component({
  selector: 'aes-demo-shell',
  templateUrl: './demo-shell.html',
  styleUrl: './demo-shell.scss',
})
export class DemoShellComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly badges = input<readonly string[]>([]);
  readonly sourcePath = input<string>();
}
