import { SpatialGrid } from './SpatialGrid';

describe('SpatialGrid', () => {
  it('returns only items within the query radius', () => {
    const grid = new SpatialGrid<{ x: number; y: number }>(50, 200, 200);
    const inside = { x: 10, y: 10 };
    const edge = { x: 40, y: 10 };
    const outside = { x: 180, y: 180 };

    grid.insert(inside);
    grid.insert(edge);
    grid.insert(outside);

    const out: Array<{ x: number; y: number }> = [];
    grid.queryRadius(10, 10, 40, out);

    expect(out).toEqual(expect.arrayContaining([inside, edge]));
    expect(out).not.toContain(outside);
    expect(out).toHaveLength(2);
  });

  it('reuses the output array instead of allocating a new one', () => {
    const grid = new SpatialGrid<{ x: number; y: number }>(50, 100, 100);
    grid.insert({ x: 5, y: 5 });
    const out: Array<{ x: number; y: number }> = [{ x: 99, y: 99 }];

    const result = grid.queryRadius(5, 5, 20, out);

    expect(result).toBe(out);
    expect(out).toHaveLength(1);
    expect(out[0]).toEqual({ x: 5, y: 5 });
  });

  it('visits occupied cells once', () => {
    const grid = new SpatialGrid<{ x: number; y: number }>(50, 200, 200);
    const a = { x: 10, y: 10 };
    const b = { x: 12, y: 12 };
    const c = { x: 160, y: 160 };
    grid.insert(a);
    grid.insert(b);
    grid.insert(c);

    const seen: Array<Array<{ x: number; y: number }>> = [];
    grid.forEachCell((bucket) => {
      seen.push([...bucket]);
    });

    expect(seen).toHaveLength(2);
    expect(seen).toEqual(
      expect.arrayContaining([expect.arrayContaining([a, b]), expect.arrayContaining([c])]),
    );
  });

  it('clear drops previous inserts', () => {
    const grid = new SpatialGrid<{ x: number; y: number }>(50, 100, 100);
    grid.insert({ x: 8, y: 8 });
    grid.clear();

    const out: Array<{ x: number; y: number }> = [];
    grid.queryRadius(8, 8, 20, out);

    expect(out).toEqual([]);
  });
});
