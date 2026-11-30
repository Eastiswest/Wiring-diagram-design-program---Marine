import { describe, expect, it } from 'vitest';
import { routeCable, type Point, type Rect } from './routing';

/** True when any segment of the route passes through the interior of the rectangle. */
function crosses(points: Point[], r: Rect): boolean {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const lx = Math.min(a.x, b.x), hx = Math.max(a.x, b.x), ly = Math.min(a.y, b.y), hy = Math.max(a.y, b.y);
    if (hx > r.x && lx < r.x + r.width && hy > r.y && ly < r.y + r.height) return true;
  }
  return false;
}
const bends = (points: Point[]) => points.length - 2;
const orthogonal = (points: Point[]) => points.every((p, i) => i === 0 || p.x === points[i - 1].x || p.y === points[i - 1].y);

describe('cable routing', () => {
  it('runs straight between facing terminals', () => {
    const r = routeCable({ x: 100, y: 50, side: 'right' }, { x: 300, y: 50, side: 'left' }, []);
    expect(r.points).toEqual([{ x: 100, y: 50 }, { x: 300, y: 50 }]);
    expect(r.clear).toBe(true);
  });

  it('uses a simple dog-leg when nothing is in the way', () => {
    const r = routeCable({ x: 100, y: 50, side: 'right' }, { x: 300, y: 150, side: 'left' }, []);
    expect(orthogonal(r.points)).toBe(true);
    expect(bends(r.points)).toBe(2);
  });

  it('goes round a component standing between the terminals', () => {
    const wall: Rect = { x: 180, y: 0, width: 40, height: 100 };
    const r = routeCable({ x: 100, y: 50, side: 'right' }, { x: 300, y: 50, side: 'left' }, [wall]);
    expect(r.clear).toBe(true);
    expect(orthogonal(r.points)).toBe(true);
    expect(crosses(r.points, wall)).toBe(false);
  });

  it('reproduces the reported case: a cable down past a battery to a starter below', () => {
    // Isolator at top with OUT on its right, battery directly below it, starter below that with + on its left.
    const isolator: Rect = { x: 590, y: 295, width: 90, height: 76 };
    const battery: Rect = { x: 572, y: 530, width: 115, height: 76 };
    const starter: Rect = { x: 580, y: 848, width: 110, height: 70 };
    const r = routeCable({ x: 680, y: 333, side: 'right' }, { x: 580, y: 872, side: 'left' }, [isolator, battery, starter]);
    expect(r.clear).toBe(true);
    for (const rect of [isolator, battery, starter]) expect(crosses(r.points, rect)).toBe(false);
    expect(orthogonal(r.points)).toBe(true);
  });

  it('leaves and arrives square to the terminals', () => {
    const a: Rect = { x: 0, y: 0, width: 100, height: 100 };
    const b: Rect = { x: 300, y: 300, width: 100, height: 100 };
    const r = routeCable({ x: 50, y: 0, side: 'top' }, { x: 350, y: 400, side: 'bottom' }, [a, b]);
    expect(r.points[1].x).toBe(50);
    expect(r.points[1].y).toBeLessThan(0);
    const n = r.points.length;
    expect(r.points[n - 2].x).toBe(350);
    expect(r.points[n - 2].y).toBeGreaterThan(400);
    expect(crosses(r.points, a)).toBe(false);
    expect(crosses(r.points, b)).toBe(false);
  });

  it('falls back to an elbow when a terminal is boxed in', () => {
    const box: Rect[] = [
      { x: 140, y: -100, width: 20, height: 300 },
      { x: -100, y: -100, width: 260, height: 20 },
      { x: -100, y: 180, width: 260, height: 20 },
      { x: -100, y: -100, width: 20, height: 300 },
    ];
    const r = routeCable({ x: 50, y: 50, side: 'right' }, { x: 400, y: 50, side: 'left' }, box);
    expect(r.clear).toBe(false);
    expect(r.points.length).toBeGreaterThanOrEqual(2);
  });

  it('routes a full drawing quickly', () => {
    const rects: Rect[] = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) rects.push({ x: i * 220, y: j * 160, width: 120, height: 80 });
    const t0 = performance.now();
    for (let k = 0; k < 60; k++) {
      const a = rects[(k * 7) % rects.length];
      const b = rects[(k * 13 + 5) % rects.length];
      const r = routeCable({ x: a.x + a.width, y: a.y + 40, side: 'right' }, { x: b.x, y: b.y + 40, side: 'left' }, rects);
      expect(r.clear).toBe(true);
      for (const rect of rects) expect(crosses(r.points, rect)).toBe(false);
    }
    expect(performance.now() - t0).toBeLessThan(1500);
  });
});
