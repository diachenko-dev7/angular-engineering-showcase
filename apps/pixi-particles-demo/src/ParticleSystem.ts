import { ParticleContainer, Sprite, type Application, type Texture } from 'pixi.js';
import { SpatialGrid, type HasPosition } from './SpatialGrid';
import { clamp, randRange } from './utils';

export const MAX_PARTICLES = 8000;
export const DEFAULT_COUNT = 4000;
export const MIN_COUNT = 1000;
export const SLIDER_MAX = 5000;
export const MOUSE_RADIUS = 96;
export const BURST_COUNT = 80;

const DAMPING = 0.996;
const MOUSE_FORCE = 1800;
const MAX_SPEED = 420;
const SEPARATION_RADIUS = 16;
const MAX_BOID_NEIGHBORS = 12;
const ALIGNMENT_WEIGHT = 18;
const COHESION_WEIGHT = 10;
const SEPARATION_WEIGHT = 36;
const TINTS = [0x7dd3fc, 0x67e8f9, 0xa5b4fc, 0x5eead4, 0x93c5fd, 0xf0abfc];
const BURST_TINTS = [0xfbbf24, 0xfb7185, 0xf97316];

export interface MouseState {
  x: number;
  y: number;
  active: boolean;
  attract: boolean;
}

export interface Particle extends HasPosition {
  sprite: Sprite;
  vx: number;
  vy: number;
  alive: boolean;
}

export class ParticleSystem {
  readonly particles: Particle[] = [];

  private liveCount = 0;
  boidsEnabled = true;
  private readonly container: ParticleContainer;
  private readonly grid: SpatialGrid<Particle>;
  private readonly nearby: Particle[] = [];
  private readonly texture: Texture;
  private width: number;
  private height: number;

  constructor(app: Application, texture: Texture) {
    this.texture = texture;
    this.width = app.screen.width;
    this.height = app.screen.height;

    // Why ParticleContainer: one GPU batch for homogeneous sprites.
    // Only upload position+tint — scale/rotation/uvs would inflate the vertex buffer.
    this.container = new ParticleContainer(MAX_PARTICLES, {
      vertices: false,
      position: true,
      rotation: false,
      uvs: false,
      tint: true,
      alpha: false,
      scale: false,
    });
    this.container.interactiveChildren = false;
    this.container.eventMode = 'none';
    app.stage.addChild(this.container);

    this.grid = new SpatialGrid<Particle>(MOUSE_RADIUS, this.width, this.height);
    this.preallocate();
  }

  get count(): number {
    return this.liveCount;
  }

  setCount(count: number): void {
    const target = clamp(Math.round(count), 0, MAX_PARTICLES);
    while (this.liveCount < target) {
      this.activateRandom();
    }
    while (this.liveCount > target) {
      this.deactivateLast();
    }
  }

  spawnBurst(x: number, y: number, count = BURST_COUNT): void {
    const n = Math.min(count, MAX_PARTICLES - this.liveCount);
    for (let i = 0; i < n; i += 1) {
      const particle = this.activate();
      if (!particle) {
        return;
      }
      const angle = (Math.PI * 2 * i) / n + randRange(-0.1, 0.1);
      const speed = randRange(180, 380);
      particle.x = x;
      particle.y = y;
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed;
      particle.sprite.tint = BURST_TINTS[i % BURST_TINTS.length];
      this.syncSprite(particle);
    }
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.grid.resize(width, height);
  }

  update(dt: number, mouse: MouseState): void {
    this.grid.clear();
    for (let i = 0; i < this.liveCount; i += 1) {
      this.grid.insert(this.particles[i]);
    }

    if (this.boidsEnabled) {
      this.applyBoids(dt);
    }

    if (mouse.active) {
      this.applyMouseForce(mouse, dt);
    }

    const maxX = Math.max(0, this.width - this.texture.width);
    const maxY = Math.max(0, this.height - this.texture.height);
    const maxSpeedSq = MAX_SPEED * MAX_SPEED;

    for (let i = 0; i < this.liveCount; i += 1) {
      const particle = this.particles[i];
      particle.vx *= DAMPING;
      particle.vy *= DAMPING;

      const speedSq = particle.vx * particle.vx + particle.vy * particle.vy;
      if (speedSq > maxSpeedSq) {
        const scale = MAX_SPEED / Math.sqrt(speedSq);
        particle.vx *= scale;
        particle.vy *= scale;
      }

      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;

      if (particle.x < 0) {
        particle.x = 0;
        particle.vx = Math.abs(particle.vx);
      } else if (particle.x > maxX) {
        particle.x = maxX;
        particle.vx = -Math.abs(particle.vx);
      }

      if (particle.y < 0) {
        particle.y = 0;
        particle.vy = Math.abs(particle.vy);
      } else if (particle.y > maxY) {
        particle.y = maxY;
        particle.vy = -Math.abs(particle.vy);
      }

      this.syncSprite(particle);
    }
  }

  /**
   * Reynolds boids using the same grid buckets as the mouse query.
   * Why cell averages: one O(n) pass, no 5k radius queries, no bias toward the first neighbors in a bucket.
   */
  private applyBoids(dt: number): void {
    const sepRadiusSq = SEPARATION_RADIUS * SEPARATION_RADIUS;

    this.grid.forEachCell((bucket) => {
      const n = bucket.length;
      if (n < 2) {
        return;
      }

      let avgVx = 0;
      let avgVy = 0;
      let avgX = 0;
      let avgY = 0;
      for (let i = 0; i < n; i += 1) {
        const item = bucket[i];
        avgVx += item.vx;
        avgVy += item.vy;
        avgX += item.x;
        avgY += item.y;
      }
      avgVx /= n;
      avgVy /= n;
      avgX /= n;
      avgY /= n;

      const sample = Math.min(n - 1, MAX_BOID_NEIGHBORS);
      for (let i = 0; i < n; i += 1) {
        const particle = bucket[i];
        let separateX = 0;
        let separateY = 0;
        let closeNeighbors = 0;

        for (let k = 1; k <= sample; k += 1) {
          const other = bucket[(i + k) % n];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 0 && distSq < sepRadiusSq) {
            separateX += dx;
            separateY += dy;
            closeNeighbors += 1;
          }
        }

        particle.vx +=
          ((avgVx - particle.vx) * ALIGNMENT_WEIGHT +
            (avgX - particle.x) * COHESION_WEIGHT +
            (closeNeighbors > 0 ? (separateX / closeNeighbors) * SEPARATION_WEIGHT : 0)) *
          dt;
        particle.vy +=
          ((avgVy - particle.vy) * ALIGNMENT_WEIGHT +
            (avgY - particle.y) * COHESION_WEIGHT +
            (closeNeighbors > 0 ? (separateY / closeNeighbors) * SEPARATION_WEIGHT : 0)) *
          dt;
      }
    });
  }

  private applyMouseForce(mouse: MouseState, dt: number): void {
    this.grid.queryRadius(mouse.x, mouse.y, MOUSE_RADIUS, this.nearby);
    const sign = mouse.attract ? -1 : 1;

    for (let i = 0; i < this.nearby.length; i += 1) {
      const particle = this.nearby[i];
      const dx = particle.x - mouse.x;
      const dy = particle.y - mouse.y;
      const distSq = dx * dx + dy * dy;
      if (distSq === 0) {
        continue;
      }
      const dist = Math.sqrt(distSq);
      const strength = ((MOUSE_RADIUS - dist) / MOUSE_RADIUS) * MOUSE_FORCE * sign * dt;
      particle.vx += (dx / dist) * strength;
      particle.vy += (dy / dist) * strength;
    }
  }

  private preallocate(): void {
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const sprite = new Sprite(this.texture);
      sprite.tint = TINTS[i % TINTS.length];
      sprite.roundPixels = false;
      this.particles.push({
        sprite,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        alive: false,
      });
    }
  }

  private activate(): Particle | undefined {
    if (this.liveCount >= this.particles.length) {
      return undefined;
    }
    const particle = this.particles[this.liveCount];
    particle.alive = true;
    this.container.addChild(particle.sprite);
    this.liveCount += 1;
    return particle;
  }

  private activateRandom(): void {
    const particle = this.activate();
    if (!particle) {
      return;
    }
    particle.x = randRange(0, Math.max(0, this.width - this.texture.width));
    particle.y = randRange(0, Math.max(0, this.height - this.texture.height));
    particle.vx = randRange(-90, 90);
    particle.vy = randRange(-90, 90);
    particle.sprite.tint = TINTS[this.liveCount % TINTS.length];
    this.syncSprite(particle);
  }

  private deactivateLast(): void {
    if (this.liveCount === 0) {
      return;
    }
    this.liveCount -= 1;
    const particle = this.particles[this.liveCount];
    particle.alive = false;
    particle.vx = 0;
    particle.vy = 0;
    this.container.removeChild(particle.sprite);
  }

  private syncSprite(particle: Particle): void {
    particle.sprite.x = particle.x;
    particle.sprite.y = particle.y;
  }
}
