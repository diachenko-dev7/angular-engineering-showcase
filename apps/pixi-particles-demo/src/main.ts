import { Application } from 'pixi.js';
import { HUD } from './HUD';
import {
  BURST_COUNT,
  DEFAULT_COUNT,
  ParticleSystem,
  type MouseState,
} from './ParticleSystem';
import { createDotTexture } from './utils';

function requireCanvas(view: unknown): HTMLCanvasElement {
  if (!(view instanceof HTMLCanvasElement)) {
    throw new Error('PixiJS did not create an HTMLCanvasElement view.');
  }
  return view;
}

function boot(): void {
  const app = new Application({
    resizeTo: window,
    backgroundColor: 0x0b1020,
    backgroundAlpha: 1,
    antialias: false,
    autoDensity: true,
    // Why resolution 1: 5k sprites at devicePixelRatio 2 doubles fillrate on a mid laptop.
    resolution: 1,
    powerPreference: 'high-performance',
  });

  document.body.appendChild(requireCanvas(app.view));

  const texture = createDotTexture(app.renderer);
  const particles = new ParticleSystem(app, texture);
  particles.setCount(DEFAULT_COUNT);

  const hud = new HUD({
    onCountChange: (count) => particles.setCount(count),
    onBoidsChange: (enabled) => {
      particles.boidsEnabled = enabled;
    },
  });

  const mouse: MouseState = { x: 0, y: 0, active: false, attract: false };

  app.stage.eventMode = 'static';
  app.stage.hitArea = app.screen;
  app.stage.on('pointermove', (event) => {
    mouse.x = event.global.x;
    mouse.y = event.global.y;
    mouse.active = true;
    mouse.attract = event.shiftKey;
  });
  app.stage.on('pointerleave', () => {
    mouse.active = false;
  });
  app.stage.on('pointerdown', (event) => {
    mouse.attract = event.shiftKey;
    particles.spawnBurst(event.global.x, event.global.y, BURST_COUNT);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Shift') {
      mouse.attract = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'Shift') {
      mouse.attract = false;
    }
  });

  window.addEventListener('resize', () => {
    particles.resize(app.screen.width, app.screen.height);
  });

  app.ticker.add(() => {
    const dt = Math.min(app.ticker.deltaMS / 1000, 0.05);
    particles.update(dt, mouse);
    hud.tick(app.ticker.deltaMS, particles.count);
  });
}

boot();
