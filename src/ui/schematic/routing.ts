/**
 * Orthogonal cable routing that avoids components.
 *
 * Each cable leaves its terminal on a short stub, then follows the shortest
 * right-angled path to the other terminal's stub that does not pass through
 * any component, with a penalty per bend so that routes stay simple. The
 * search runs on a sparse grid made from the edges of the components (grown
 * by a clearance margin) and the two stub points, so it is exact for
 * rectangular obstacles and cheap enough to run for every cable.
 */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export type RouteSide = 'left' | 'right' | 'top' | 'bottom';
export interface RouteEnd {
  x: number;
  y: number;
  side: RouteSide;
}
export interface RouteOptions {
  /** Clearance kept from components */
  margin?: number;
  /** Length of the straight stub leaving each terminal; at least the margin */
  sourceStub?: number;
  targetStub?: number;
  /** Cost of a bend, in drawing units of extra length */
  bendPenalty?: number;
  cornerRadius?: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface Route {
  points: Point[];
  path: string;
  labelX: number;
  labelY: number;
  /** False when no clear route exists and the cable falls back to a simple elbow */
  clear: boolean;
}

// Directions: 0 right, 1 down, 2 left, 3 up
const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
const DIR: Record<RouteSide, number> = { right: 0, bottom: 1, left: 2, top: 3 };
const round = (n: number) => Math.round(n * 2) / 2;

/** Small stable hash, used to give different cables slightly different tracks. */
export function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function inflate(r: Rect, m: number): Rect {
  return { x: round(r.x - m), y: round(r.y - m), width: round(r.width + 2 * m), height: round(r.height + 2 * m) };
}
const strictlyInside = (p: Point, r: Rect) => p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height;
const intersects = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

function uniqueSorted(values: number[]): number[] {
  const out = [...new Set(values.map(round))];
  out.sort((a, b) => a - b);
  return out;
}

class MinHeap {
  private keys: number[] = [];
  private vals: number[] = [];
  get size() {
    return this.keys.length;
  }
  push(key: number, val: number) {
    const k = this.keys;
    const v = this.vals;
    let i = k.length;
    k.push(key);
    v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= k[i]) break;
      [k[p], k[i]] = [k[i], k[p]];
      [v[p], v[i]] = [v[i], v[p]];
      i = p;
    }
  }
  pop(): [number, number] {
    const k = this.keys;
    const v = this.vals;
    const top: [number, number] = [k[0], v[0]];
    const lk = k.pop()!;
    const lv = v.pop()!;
    if (k.length) {
      k[0] = lk;
      v[0] = lv;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < k.length && k[l] < k[m]) m = l;
        if (r < k.length && k[r] < k[m]) m = r;
        if (m === i) break;
        [k[m], k[i]] = [k[i], k[m]];
        [v[m], v[i]] = [v[i], v[m]];
        i = m;
      }
    }
    return top;
  }
}

/** Shortest clear orthogonal path between two points, or undefined when there is none. */
function search(S: Point, sDir: number, T: Point, tDir: number, obstacles: Rect[], bendPenalty: number): Point[] | undefined {
  const xs = uniqueSorted([S.x, T.x, (S.x + T.x) / 2, ...obstacles.flatMap((o) => [o.x, o.x + o.width])]);
  const ys = uniqueSorted([S.y, T.y, (S.y + T.y) / 2, ...obstacles.flatMap((o) => [o.y, o.y + o.height])]);
  const nx = xs.length;
  const ny = ys.length;
  const si = xs.indexOf(round(S.x));
  const sj = ys.indexOf(round(S.y));
  const ti = xs.indexOf(round(T.x));
  const tj = ys.indexOf(round(T.y));
  if (si < 0 || sj < 0 || ti < 0 || tj < 0) return undefined;

  const blocked = (x1: number, y1: number, x2: number, y2: number): boolean => {
    const lx = Math.min(x1, x2);
    const hx = Math.max(x1, x2);
    const ly = Math.min(y1, y2);
    const hy = Math.max(y1, y2);
    for (const o of obstacles) {
      if (y1 === y2) {
        if (y1 > o.y && y1 < o.y + o.height && hx > o.x && lx < o.x + o.width) return true;
      } else if (x1 > o.x && x1 < o.x + o.width && hy > o.y && ly < o.y + o.height) return true;
    }
    return false;
  };

  const states = nx * ny * 4;
  const g = new Float64Array(states).fill(Infinity);
  const prev = new Int32Array(states).fill(-1);
  const heap = new MinHeap();
  const id = (i: number, j: number, d: number) => (j * nx + i) * 4 + d;
  const h = (i: number, j: number) => Math.abs(xs[i] - xs[ti]) + Math.abs(ys[j] - ys[tj]);
  const start = id(si, sj, sDir);
  g[start] = 0;
  heap.push(h(si, sj), start);
  let best = Infinity;
  let bestState = -1;
  while (heap.size) {
    const [f, state] = heap.pop();
    if (f >= best) break;
    const d = state % 4;
    const cell = (state - d) / 4;
    const i = cell % nx;
    const j = (cell - i) / nx;
    const cost = g[state];
    if (f > cost + h(i, j) + 1e-9) continue; // stale entry
    if (i === ti && j === tj) {
      const total = cost + (d === tDir ? 0 : bendPenalty);
      if (total < best) {
        best = total;
        bestState = state;
      }
      continue;
    }
    for (let nd = 0; nd < 4; nd++) {
      if (nd === (d + 2) % 4) continue; // no doubling back
      const ni = i + DX[nd];
      const nj = j + DY[nd];
      if (ni < 0 || nj < 0 || ni >= nx || nj >= ny) continue;
      if (blocked(xs[i], ys[j], xs[ni], ys[nj])) continue;
      const step = Math.abs(xs[ni] - xs[i]) + Math.abs(ys[nj] - ys[j]) + (nd === d ? 0 : bendPenalty);
      const next = id(ni, nj, nd);
      if (cost + step < g[next] - 1e-9) {
        g[next] = cost + step;
        prev[next] = state;
        heap.push(cost + step + h(ni, nj), next);
      }
    }
  }
  if (bestState < 0) return undefined;
  const points: Point[] = [];
  for (let s = bestState; s >= 0; s = prev[s]) {
    const d = s % 4;
    const cell = (s - d) / 4;
    const i = cell % nx;
    points.push({ x: xs[i], y: ys[(cell - i) / nx] });
  }
  return points.reverse();
}

function simplify(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const n = out.length;
    if (n && Math.abs(out[n - 1].x - p.x) < 0.01 && Math.abs(out[n - 1].y - p.y) < 0.01) continue;
    if (n >= 2) {
      const a = out[n - 2];
      const b = out[n - 1];
      const collinear = (Math.abs(a.x - b.x) < 0.01 && Math.abs(b.x - p.x) < 0.01) || (Math.abs(a.y - b.y) < 0.01 && Math.abs(b.y - p.y) < 0.01);
      if (collinear) {
        out[n - 1] = p;
        continue;
      }
    }
    out.push(p);
  }
  return out;
}

/** SVG path through the points with rounded corners. */
export function pathFromPoints(points: Point[], radius = 6): string {
  if (!points.length) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1];
    const b = points[i];
    const c = points[i + 1];
    const inLen = Math.hypot(b.x - a.x, b.y - a.y);
    const outLen = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    if (r < 0.5) {
      d += ` L ${b.x} ${b.y}`;
      continue;
    }
    const p1 = { x: b.x - ((b.x - a.x) / inLen) * r, y: b.y - ((b.y - a.y) / inLen) * r };
    const p2 = { x: b.x + ((c.x - b.x) / outLen) * r, y: b.y + ((c.y - b.y) / outLen) * r };
    d += ` L ${p1.x} ${p1.y} Q ${b.x} ${b.y} ${p2.x} ${p2.y}`;
  }
  const last = points[points.length - 1];
  if (points.length > 1) d += ` L ${last.x} ${last.y}`;
  return d;
}

function labelPoint(points: Point[]): Point {
  let best = 0;
  let at = points[0];
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    if (len > best) {
      best = len;
      at = { x: (points[i].x + points[i - 1].x) / 2, y: (points[i].y + points[i - 1].y) / 2 };
    }
  }
  return at;
}

/**
 * Route a cable between two terminals around the given component rectangles.
 * The rectangles may include the components the cable connects to.
 */
export function routeCable(source: RouteEnd, target: RouteEnd, components: Rect[], options: RouteOptions = {}): Route {
  const margin = options.margin ?? 12;
  const bendPenalty = options.bendPenalty ?? 40;
  const sDir = DIR[source.side];
  const tOut = DIR[target.side];
  const sStub = Math.max(options.sourceStub ?? margin, margin);
  const tStub = Math.max(options.targetStub ?? margin, margin);
  const S = { x: round(source.x + DX[sDir] * sStub), y: round(source.y + DY[sDir] * sStub) };
  const T = { x: round(target.x + DX[tOut] * tStub), y: round(target.y + DY[tOut] * tStub) };
  // A component that swallows a stub (overlapping or touching parts) cannot be routed around.
  const all = components.map((r) => inflate(r, margin)).filter((r) => !strictlyInside(S, r) && !strictlyInside(T, r));

  // Start with the components near the cable and widen until the set stops growing.
  const reach = 200;
  let region: Rect = { x: Math.min(S.x, T.x) - reach, y: Math.min(S.y, T.y) - reach, width: Math.abs(S.x - T.x) + 2 * reach, height: Math.abs(S.y - T.y) + 2 * reach };
  let local = all.filter((r) => intersects(r, region));
  for (let pass = 0; pass < 3; pass++) {
    const x1 = Math.min(region.x, ...local.map((r) => r.x));
    const y1 = Math.min(region.y, ...local.map((r) => r.y));
    const x2 = Math.max(region.x + region.width, ...local.map((r) => r.x + r.width));
    const y2 = Math.max(region.y + region.height, ...local.map((r) => r.y + r.height));
    region = { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
    const wider = all.filter((r) => intersects(r, region));
    if (wider.length === local.length) break;
    local = wider;
  }

  const arrive = (tOut + 2) % 4;
  const found = search(S, sDir, T, arrive, local, bendPenalty) ?? (local.length < all.length ? search(S, sDir, T, arrive, all, bendPenalty) : undefined);
  const middle = found ?? [S, { x: T.x, y: S.y }, T];
  const points = simplify([{ x: source.x, y: source.y }, ...middle, { x: target.x, y: target.y }]);
  const label = labelPoint(points);
  return { points, path: pathFromPoints(points, options.cornerRadius ?? 6), labelX: label.x, labelY: label.y, clear: Boolean(found) };
}

/** Clearance and stub lengths for a cable, varied a little per cable and per terminal so parallel runs separate. */
export function routeOptionsFor(cableId: string, sourceTerminal: string, targetTerminal: string): RouteOptions {
  const margin = 10 + (hashString(cableId) % 3) * 4;
  return {
    margin,
    sourceStub: margin + 4 + (hashString(sourceTerminal) % 3) * 4,
    targetStub: margin + 4 + (hashString(targetTerminal) % 3) * 4,
  };
}
