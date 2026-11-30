import { describe, expect, it } from 'vitest';
import { TERMINAL_ZONE, TRACK_SPACING, keepOutRect, routeAllCables, routeCable, routeOptionsFor, separateOverlaps, type Point, type Rect } from './routing';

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

describe('terminal keep-out', () => {
  // The reported case: a battery below an isolator, cabled from the battery's top terminal to the
  // isolator's IN on its left. The isolator has CTRL and GND terminals on its underside.
  const isolator: Rect = { x: 530, y: 385, width: 150, height: 125 };
  const battery: Rect = { x: 497, y: 780, width: 197, height: 130 };
  const obstacles = [
    { core: isolator, keepOut: keepOutRect(isolator, ['left', 'right', 'bottom']) },
    { core: battery, keepOut: keepOutRect(battery, ['top', 'bottom']) },
  ];
  const ctrl = { x: 580, y: 510 }; // CTRL terminal on the underside of the isolator
  const options = routeOptionsFor('W005', 'B1:pos', 'S2:in');
  const r = routeCable({ x: 596, y: 780, side: 'top' }, { x: 530, y: 447, side: 'left' }, obstacles, options);

  it('keeps the cable out of the strip where another terminal sits', () => {
    expect(r.clear).toBe(true);
    const strip: Rect = { x: isolator.x, y: isolator.y + isolator.height, width: isolator.width, height: TERMINAL_ZONE };
    expect(crosses(r.points, strip)).toBe(false);
    // Nothing passes within a terminal square's width of CTRL.
    expect(crosses(r.points, { x: ctrl.x - 8, y: ctrl.y - 8, width: 16, height: 16 })).toBe(false);
    expect(crosses(r.points, isolator)).toBe(false);
    expect(crosses(r.points, battery)).toBe(false);
  });

  it('still lets a cable out through the strip of its own terminal', () => {
    const own = routeCable({ x: ctrl.x, y: ctrl.y, side: 'bottom' }, { x: 900, y: 700, side: 'left' }, obstacles, routeOptionsFor('W9', 'S2:ctrl', 'X:in'));
    expect(own.clear).toBe(true);
    expect(own.points[1].x).toBe(ctrl.x);
    expect(own.points[1].y).toBeGreaterThanOrEqual(ctrl.y + TERMINAL_ZONE);
    expect(crosses(own.points, isolator)).toBe(false);
  });

  it('avoids just the body when two parts are too close for the strips to clear', () => {
    const a: Rect = { x: 0, y: 0, width: 100, height: 60 };
    const b: Rect = { x: 120, y: 0, width: 100, height: 60 }; // 20 apart: inside each other's strips
    const close = [
      { core: a, keepOut: keepOutRect(a, ['right']) },
      { core: b, keepOut: keepOutRect(b, ['left']) },
    ];
    const route = routeCable({ x: 100, y: 30, side: 'right' }, { x: 120, y: 30, side: 'left' }, close, routeOptionsFor('W1', 'a:out', 'b:in'));
    expect(crosses(route.points, a)).toBe(false);
    expect(crosses(route.points, b)).toBe(false);
  });
});

describe('parts placed close together', () => {
  it('joins offset facing terminals with a short dog-leg, not a loop', () => {
    const a: Rect = { x: 0, y: 0, width: 100, height: 60 };
    const b: Rect = { x: 120, y: 0, width: 100, height: 80 };
    const close = [
      { core: a, keepOut: keepOutRect(a, ['right']) },
      { core: b, keepOut: keepOutRect(b, ['left']) },
    ];
    const route = routeCable({ x: 100, y: 30, side: 'right' }, { x: 120, y: 50, side: 'left' }, close, routeOptionsFor('W1', 'a:out', 'b:in'));
    expect(crosses(route.points, a)).toBe(false);
    expect(crosses(route.points, b)).toBe(false);
    expect(bends(route.points)).toBe(2);
    // Every point stays in the gap between the two parts.
    for (const pt of route.points) {
      expect(pt.x).toBeGreaterThanOrEqual(100);
      expect(pt.x).toBeLessThanOrEqual(120);
    }
  });
});

describe('cables sharing a run', () => {
  /** Length over which two routes lie on top of each other. */
  function overlap(a: Point[], b: Point[]): number {
    let total = 0;
    for (let i = 1; i < a.length; i++) {
      for (let j = 1; j < b.length; j++) {
        const [p, q, r, s] = [a[i - 1], a[i], b[j - 1], b[j]];
        if (p.y === q.y && r.y === s.y && Math.abs(p.y - r.y) < 3) total += Math.max(0, Math.min(Math.max(p.x, q.x), Math.max(r.x, s.x)) - Math.max(Math.min(p.x, q.x), Math.min(r.x, s.x)));
        if (p.x === q.x && r.x === s.x && Math.abs(p.x - r.x) < 3) total += Math.max(0, Math.min(Math.max(p.y, q.y), Math.max(r.y, s.y)) - Math.max(Math.min(p.y, q.y), Math.min(r.y, s.y)));
      }
    }
    return total;
  }

  it('moves overlapping runs onto parallel tracks one spacing apart', () => {
    // Two cables with an identical middle run.
    const a: Point[] = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 200 }, { x: 100, y: 200 }];
    const b: Point[] = [{ x: 0, y: 20 }, { x: 50, y: 20 }, { x: 50, y: 180 }, { x: 100, y: 180 }];
    expect(overlap(a, b)).toBeGreaterThan(100);
    const [a2, b2] = separateOverlaps([a, b], []);
    expect(overlap(a2, b2)).toBe(0);
    expect(Math.abs(a2[1].x - b2[1].x)).toBe(TRACK_SPACING);
    // Still right-angled, and the ends have not moved.
    expect(orthogonal(a2) && orthogonal(b2)).toBe(true);
    expect(a2[0]).toEqual(a[0]);
    expect(a2[3]).toEqual(a[3]);
  });

  it('leaves a run that ends on a terminal where it is and moves the other aside', () => {
    const fixed: Point[] = [{ x: 50, y: 0 }, { x: 50, y: 300 }]; // straight between two terminals
    const other: Point[] = [{ x: 0, y: 50 }, { x: 50, y: 50 }, { x: 50, y: 250 }, { x: 100, y: 250 }];
    const [f2, o2] = separateOverlaps([fixed, other], []);
    expect(f2).toEqual(fixed);
    expect(Math.abs(o2[1].x - 50)).toBe(TRACK_SPACING);
    expect(overlap(f2, o2)).toBe(0);
  });

  it('does not push a run into a component', () => {
    const a: Point[] = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 200 }, { x: 100, y: 200 }];
    const b: Point[] = [{ x: 0, y: 20 }, { x: 50, y: 20 }, { x: 50, y: 180 }, { x: 100, y: 180 }];
    const wallLeft: Rect = { x: 40, y: 60, width: 8, height: 60 };
    const wallRight: Rect = { x: 52, y: 60, width: 8, height: 60 };
    const moved = separateOverlaps([a, b], [wallLeft, wallRight]);
    for (const route of moved) for (const wall of [wallLeft, wallRight]) expect(crosses(route, wall)).toBe(false);
  });

  it('separates the cables of a whole drawing', () => {
    // A column of sources feeding a column of loads past a block in the middle: every cable wants the same corridor.
    const sources: Rect[] = [0, 1, 2, 3].map((i) => ({ x: 0, y: i * 120, width: 100, height: 60 }));
    const loads: Rect[] = [0, 1, 2, 3].map((i) => ({ x: 600, y: i * 120 + 300, width: 100, height: 60 }));
    const block: Rect = { x: 280, y: 150, width: 120, height: 300 };
    const obstacles = [...sources.map((r) => ({ core: r, keepOut: keepOutRect(r, ['right']) })), ...loads.map((r) => ({ core: r, keepOut: keepOutRect(r, ['left']) })), { core: block, keepOut: block }];
    const cables = sources.map((s, i) => ({
      id: `w${i}`,
      source: { x: s.x + s.width, y: s.y + 30, side: 'right' as const },
      target: { x: loads[i].x, y: loads[i].y + 30, side: 'left' as const },
      sourceTerminal: `s${i}:out`,
      targetTerminal: `l${i}:in`,
    }));
    const routes = [...routeAllCables(cables, obstacles).values()].map((r) => r.points);
    for (const route of routes) {
      expect(orthogonal(route)).toBe(true);
      for (const o of obstacles) expect(crosses(route, o.core)).toBe(false);
    }
    for (let i = 0; i < routes.length; i++) for (let j = i + 1; j < routes.length; j++) expect(overlap(routes[i], routes[j])).toBeLessThan(2);
  });
});

describe('cable labels', () => {
  it('are placed clear of components and of each other', () => {
    const a: Rect = { x: 0, y: 0, width: 100, height: 60 };
    const b: Rect = { x: 0, y: 300, width: 100, height: 60 };
    const obstacles = [a, b].map((r) => ({ core: r, keepOut: keepOutRect(r, ['right']) }));
    const cables = [0, 1].map((i) => ({
      id: `w${i}`,
      source: { x: 100, y: 20 + i * 20, side: 'right' as const },
      target: { x: 100, y: 320 + i * 20, side: 'right' as const },
      sourceTerminal: `a:${i}`,
      targetTerminal: `b:${i}`,
      labelWidth: 90,
    }));
    const routes = [...routeAllCables(cables, obstacles).values()];
    const boxes = routes.map((r) => ({ x: r.labelX - 45, y: r.labelY - 7, width: 90, height: 14 }));
    const hit = (p: Rect, q: Rect) => p.x < q.x + q.width && p.x + p.width > q.x && p.y < q.y + q.height && p.y + p.height > q.y;
    expect(hit(boxes[0], boxes[1])).toBe(false);
    for (const box of boxes) for (const r of [a, b]) expect(hit(box, r)).toBe(false);
  });
});
