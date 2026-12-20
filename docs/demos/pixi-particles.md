# PixiJS particle field

## Overview

This Nx application is a standalone Vite/PixiJS 7 demo rather than an Angular component. It renders a fullscreen particle field with ParticleContainer, preallocated sprites, a uniform spatial grid, mouse forces, click bursts, and an optional Reynolds-style boids update.

## Problem

Thousands of moving sprites create pressure in both the CPU update loop and the GPU submission path. Allocating objects during animation, using a scene-graph object for every UI control, or querying every particle for every interaction can introduce garbage collection and quadratic work.

The demo addresses those constraints with a bounded particle pool, one shared texture, a Pixi particle container configured for only the attributes it needs, and spatial bucketing for local queries.

## Approach

[ParticleSystem](../../apps/pixi-particles-demo/src/ParticleSystem.ts) preallocates 8,000 sprites and keeps the first liveCount entries active. setCount activates or deactivates existing sprites; spawnBurst reuses the same pool and assigns burst velocities and tints. ParticleContainer is configured to update position and tint while disabling vertices, rotation, UVs, alpha, and scale updates.

[SpatialGrid](../../apps/pixi-particles-demo/src/SpatialGrid.ts) uses 96-pixel uniform cells. It is cleared and rebuilt each frame, then used by queryRadius for mouse interaction. Boids use occupied-cell averages and sample up to twelve other items in the same bucket for alignment, cohesion, and separation. This is a bounded approximation rather than exact all-neighbor flocking.

[main.ts](../../apps/pixi-particles-demo/src/main.ts) creates the Pixi application with resolution 1 and high-performance preference, attaches the canvas, forwards pointer and keyboard state, updates the simulation from the ticker, and clamps delta time to 50 ms. [HUD](../../apps/pixi-particles-demo/src/HUD.ts) uses native HTML controls and updates an FPS exponential moving average and count at most every 250 ms. [utils.ts](../../apps/pixi-particles-demo/src/utils.ts) generates one circle texture and provides clamp/random helpers.

## Trade-offs

- Preallocation avoids per-frame particle object allocation and makes the maximum memory footprint predictable, but it allocates 8,000 sprites even when the live count is lower.
- ParticleContainer is efficient for homogeneous sprites, but its restricted attributes mean this system cannot freely vary scale, rotation, UVs, or other per-sprite properties without changing the rendering strategy.
- A uniform grid is simple and effective for moving points with a bounded interaction radius. Rebuilding every frame costs O(n) work and uses more memory than a sparse structure, but a quadtree or incremental index could be better for a different motion distribution.
- The boids update uses cell averages and a capped sample, which bounds work but changes flocking behavior compared with exact nearest-neighbor rules. It is a performance-oriented approximation.
- Resolution 1 intentionally avoids doubling fill rate on high-DPI screens, trading sharpness for throughput. The actual performance target still depends on device, browser, canvas size, and GPU.
- The demo has SpatialGrid unit tests, but no ParticleSystem or browser-level rendering tests. Worker/SharedArrayBuffer, texture atlases, instanced rendering, and incremental spatial indexing remain documented future options in the app README.

## Key Takeaways

- Rendering scale requires coordinating allocation, data locality, query complexity, and GPU batching.
- Pooling and bounded work are useful when the simulation has a known maximum.
- A spatial index should match object motion and query patterns; the simplest structure that meets the workload is often the best starting point.
- Approximation parameters should be explicit because they affect both performance and behavior.

## Interview Discussion

1. **Why use ParticleContainer?**
   The particles are homogeneous sprites and only position/tint need updates, so the container can batch them while avoiding unsupported attribute uploads.

2. **Why rebuild the spatial grid every frame?**
   All particles move, so rebuilding is simple and predictable. The grid then limits radius queries to nearby buckets instead of scanning every particle.

3. **Why is the boids algorithm only approximate?**
   It uses per-cell averages and at most twelve sampled neighbors, bounding CPU work at the cost of exact flocking behavior.

4. **What would you change above 20,000 particles?**
   Measure first, then consider GPU instancing/shaders, a worker with SharedArrayBuffer, more specialized spatial data, or reducing simulation work based on visibility.
