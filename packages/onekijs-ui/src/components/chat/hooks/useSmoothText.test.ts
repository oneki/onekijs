import { describe, expect, it } from 'vitest';
import { nextSmoothLength } from './useSmoothText';

describe('nextSmoothLength', () => {
  it('reveals the minimum rate when the backlog is small', () => {
    // backlog 10 * 3 = 30 chars/s < 70 chars/s: 70 chars/s * 0.1 s = 7 chars
    expect(nextSmoothLength(0, 10, 100, 70, 3)).toBeCloseTo(7);
    expect(nextSmoothLength(5, 1000, 1000, 70, 0)).toBeCloseTo(75);
  });

  it('catches up faster with a large backlog', () => {
    // backlog 1000 * 3 = 3000 chars/s: 3000 * 0.1 s = 300 chars
    expect(nextSmoothLength(0, 1000, 100, 70, 3)).toBeCloseTo(300);
    expect(nextSmoothLength(0, 1000, 100, 70, 3)).toBeGreaterThan(nextSmoothLength(0, 1000, 100, 70, 0));
  });

  it('never exceeds the target', () => {
    expect(nextSmoothLength(0, 10, 10000, 70, 3)).toBe(10);
    expect(nextSmoothLength(9, 10, 1000, 70, 3)).toBe(10);
    expect(nextSmoothLength(0, 5000, 60000, 70, 3)).toBe(5000);
  });

  it('does not move when no time has elapsed', () => {
    expect(nextSmoothLength(3, 10, 0, 70, 3)).toBe(3);
    expect(nextSmoothLength(3, 10, -16, 70, 3)).toBe(3);
  });

  it('stays at the target when everything is displayed', () => {
    expect(nextSmoothLength(10, 10, 100, 70, 3)).toBe(10);
    expect(nextSmoothLength(12, 10, 100, 70, 3)).toBe(10);
    expect(nextSmoothLength(0, 0, 100, 70, 3)).toBe(0);
  });

  it('never goes backwards', () => {
    let shown = 0;
    for (let i = 0; i < 200; i++) {
      const next = nextSmoothLength(shown, 400, 16, 70, 3);
      expect(next).toBeGreaterThanOrEqual(shown);
      shown = next;
    }
    expect(shown).toBe(400);
  });
});
