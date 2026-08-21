# pixi-particles-demo

Fullscreen PixiJS 7 particle field: `ParticleContainer`, object pool, spatial grid, mouse forces, click bursts, and Reynolds boids.

## Run

```bash
npm run start:pixi
```

Opens http://localhost:4210

## What can be improved next

1. A texture atlas so several visual types still share one ParticleContainer.
2. Offload kinematics to a Worker + SharedArrayBuffer.
3. Instanced GPU particles (PixiJS 8 Particle / a custom shader) if the target is more than 20k.
4. Incremental spatial hash instead of a full rebuild if many objects become static.
5. Obstacle avoidance and leader following on top of the current alignment/cohesion/separation.
