import { DEFAULT_COUNT, MIN_COUNT, SLIDER_MAX } from './ParticleSystem';

export interface HUDOptions {
  onCountChange: (count: number) => void;
  onBoidsChange: (enabled: boolean) => void;
}

/**
 * HTML overlay instead of PIXI.Text / Graphics UI.
 * Why: a native range input is cheaper than scene-graph widgets, and pointer-events
 * stay off the canvas except on the slider.
 */
export class HUD {
  private readonly fpsEl: HTMLElement;
  private readonly countEl: HTMLElement;
  private fpsEma = 60;
  private accumMs = 0;

  constructor(options: HUDOptions) {
    const fpsEl = document.getElementById('hud-fps');
    const countEl = document.getElementById('hud-count');
    const slider = document.getElementById('hud-slider');
    const boids = document.getElementById('hud-boids');

    if (!(fpsEl instanceof HTMLElement) || !(countEl instanceof HTMLElement)) {
      throw new Error('HUD markup is missing #hud-fps or #hud-count.');
    }
    if (!(slider instanceof HTMLInputElement)) {
      throw new Error('HUD markup is missing #hud-slider.');
    }
    if (!(boids instanceof HTMLInputElement)) {
      throw new Error('HUD markup is missing #hud-boids.');
    }

    this.fpsEl = fpsEl;
    this.countEl = countEl;

    slider.min = String(MIN_COUNT);
    slider.max = String(SLIDER_MAX);
    slider.step = '100';
    slider.value = String(DEFAULT_COUNT);
    slider.addEventListener('input', () => {
      options.onCountChange(Number(slider.value));
    });

    boids.checked = true;
    boids.addEventListener('change', () => {
      options.onBoidsChange(boids.checked);
    });
  }

  tick(deltaMs: number, count: number): void {
    const instant = 1000 / Math.max(deltaMs, 0.001);
    this.fpsEma = this.fpsEma * 0.9 + instant * 0.1;
    this.accumMs += deltaMs;

    if (this.accumMs < 250) {
      return;
    }

    this.fpsEl.textContent = String(Math.round(this.fpsEma));
    this.countEl.textContent = String(count);
    this.accumMs = 0;
  }
}
