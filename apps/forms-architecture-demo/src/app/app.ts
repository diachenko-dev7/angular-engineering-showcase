import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DemoShellComponent } from '@showcase/demo-shell';
import { MetricCardComponent } from '@showcase/ui';

interface ProfileCommand {
  readonly name: string;
  readonly email: string;
  readonly seniority: 'mid' | 'senior' | 'staff';
}

@Component({
  imports: [CommonModule, DemoShellComponent, MetricCardComponent, ReactiveFormsModule],
  selector: 'aes-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly fb = inject(FormBuilder);

  protected readonly submitted = signal<ProfileCommand | undefined>(undefined);
  protected readonly form = this.fb.nonNullable.group({
    name: ['Alex Developer', [Validators.required, Validators.minLength(3)]],
    email: ['alex@example.com', [Validators.required, Validators.email]],
    seniority: this.fb.nonNullable.control<ProfileCommand['seniority']>('senior'),
  });

  protected invalidFields(): number {
    return Object.values(this.form.controls).filter((control) => control.invalid).length;
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.submitted.set(this.form.getRawValue());
  }

  protected errorFor(controlName: keyof typeof this.form.controls): string {
    const control = this.form.controls[controlName];
    if (!control.touched || control.valid) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Required field';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email';
    }
    return 'Needs at least 3 characters';
  }
}
