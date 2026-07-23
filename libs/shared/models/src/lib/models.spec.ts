import { DEMOS, FEATURED_DEMOS } from './models';

describe('demo metadata', () => {
  it('keeps the portfolio in the planned 8 to 12 demo range', () => {
    expect(DEMOS.length).toBeGreaterThanOrEqual(8);
    expect(DEMOS.length).toBeLessThanOrEqual(12);
  });

  it('marks flagship demos as featured', () => {
    expect(FEATURED_DEMOS.map((demo) => demo.slug)).toContain('broadcast-channel');
  });
});
