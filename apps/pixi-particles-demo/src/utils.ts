import {
  ALPHA_MODES,
  Graphics,
  MIPMAP_MODES,
  SCALE_MODES,
  Texture,
  type IRenderer,
} from 'pixi.js';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/**
 * One shared circle texture for every particle.
 * Why generate instead of loading a PNG: zero network, guaranteed atlas-free batching in ParticleContainer.
 */
export function createDotTexture(
  renderer: IRenderer,
  radius = 4,
): Texture {
  const padding = 1;
  const graphics = new Graphics();
  graphics.beginFill(0xffffff);
  graphics.drawCircle(radius + padding, radius + padding, radius);
  graphics.endFill();

  const texture = renderer.generateTexture(graphics, {
    resolution: 1,
    region: graphics.getLocalBounds(),
  });

  // Why NPM: skip premultiply-on-upload. Circles have edge AA, but particles stay opaque-tinted.
  texture.baseTexture.alphaMode = ALPHA_MODES.NO_PREMULTIPLIED_ALPHA;
  texture.baseTexture.mipmap = MIPMAP_MODES.OFF;
  texture.baseTexture.scaleMode = SCALE_MODES.LINEAR;

  graphics.destroy();
  return texture;
}
