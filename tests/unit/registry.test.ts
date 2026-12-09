import { describe, expect, it } from 'vitest';
import { FEATURE_REGISTRY, getImplementedFeatures, getTourSteps } from '../../src/registry/features';

describe('src/registry/features', () => {
  it('ensures every registered feature and button has a unique id, valid selector, description, and unique tourOrder', () => {
    const ids = new Set<string>();
    const orders = new Set<number>();

    for (const entry of FEATURE_REGISTRY) {
      expect(entry.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);

      expect(entry.label.trim().length).toBeGreaterThan(0);
      expect(entry.description.trim().length).toBeGreaterThan(10);
      expect(entry.selector.trim().length).toBeGreaterThan(0);
      expect(Number.isInteger(entry.tourOrder)).toBe(true);
      expect(orders.has(entry.tourOrder)).toBe(false);
      orders.add(entry.tourOrder);
    }
  });

  it('tour steps only include implemented features sorted by tourOrder', () => {
    const tour = getTourSteps();
    const implemented = getImplementedFeatures();
    expect(tour.length).toBe(implemented.length);
    expect(tour.every((t) => t.implemented)).toBe(true);

    for (let i = 1; i < tour.length; i++) {
      expect(tour[i].tourOrder).toBeGreaterThan(tour[i - 1].tourOrder);
    }
  });
});
