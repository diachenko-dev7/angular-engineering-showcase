import { clamp } from './utils';

export interface HasPosition {
  x: number;
  y: number;
}

/**
 * Uniform grid rather than a quadtree: 3–5k moving points rebuild every frame,
 * so a balanced tree would cost more than a linear bucket fill.
 *
 * queryRadius is the boids extension point — neighbor lookup is O(k) in nearby cells.
 */
export class SpatialGrid<T extends HasPosition> {
  private cells: T[][] = [];
  private cols = 1;
  private rows = 1;

  constructor(
    readonly cellSize: number,
    private width: number,
    private height: number,
  ) {
    this.rebuild();
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.rebuild();
  }

  clear(): void {
    for (let i = 0; i < this.cells.length; i += 1) {
      this.cells[i].length = 0;
    }
  }

  insert(item: T): void {
    this.cells[this.indexAt(item.x, item.y)].push(item);
  }

  /**
   * Writes matches into `out` and returns it.
   * Why reuse the array: a fresh `[]` every frame at 60 FPS is needless GC pressure.
   */
  queryRadius(x: number, y: number, radius: number, out: T[]): T[] {
    out.length = 0;

    const minCol = clamp(Math.floor((x - radius) / this.cellSize), 0, this.cols - 1);
    const maxCol = clamp(Math.floor((x + radius) / this.cellSize), 0, this.cols - 1);
    const minRow = clamp(Math.floor((y - radius) / this.cellSize), 0, this.rows - 1);
    const maxRow = clamp(Math.floor((y + radius) / this.cellSize), 0, this.rows - 1);
    const radiusSq = radius * radius;

    for (let row = minRow; row <= maxRow; row += 1) {
      const rowOffset = row * this.cols;
      for (let col = minCol; col <= maxCol; col += 1) {
        const bucket = this.cells[rowOffset + col];
        for (let i = 0; i < bucket.length; i += 1) {
          const item = bucket[i];
          const dx = item.x - x;
          const dy = item.y - y;
          if (dx * dx + dy * dy <= radiusSq) {
            out.push(item);
          }
        }
      }
    }

    return out;
  }

  /**
   * Visit each occupied bucket.
   * Why cells instead of per-particle queryRadius for boids: 5k radius queries drop below 60 FPS.
   */
  forEachCell(visitor: (bucket: readonly T[]) => void): void {
    for (let i = 0; i < this.cells.length; i += 1) {
      const bucket = this.cells[i];
      if (bucket.length > 0) {
        visitor(bucket);
      }
    }
  }

  private rebuild(): void {
    this.cols = Math.max(1, Math.ceil(this.width / this.cellSize));
    this.rows = Math.max(1, Math.ceil(this.height / this.cellSize));
    const count = this.cols * this.rows;
    this.cells = new Array<T[]>(count);
    for (let i = 0; i < count; i += 1) {
      this.cells[i] = [];
    }
  }

  private indexAt(x: number, y: number): number {
    const col = clamp(Math.floor(x / this.cellSize), 0, this.cols - 1);
    const row = clamp(Math.floor(y / this.cellSize), 0, this.rows - 1);
    return row * this.cols + col;
  }
}
