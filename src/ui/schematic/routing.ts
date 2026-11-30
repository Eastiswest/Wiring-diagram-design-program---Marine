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
/**
 * A component as the router sees it: its body, and a keep-out rectangle that
 * also covers the strip outside each side that carries terminals, where the
 * terminal squares, their labels and the cable stubs sit.
 */
export interface Obstacle {
  core: Rect;
  keepOut: Rect;
}
/** Depth of the terminal strip kept clear outside a side that has terminals. */
export const TERMINAL_ZONE = 18;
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
  /** Size of the cable's label, so that it can be placed clear of components */
  labelWidth?: number;
  labelHeight?: number;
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

const searchCache = new Map<string, Point[] | undefined>();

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

/**
 * Where to put the label: on the longest run of the cable, at a point where
 * the label does not cover a component. Falls back to the middle of the longest run.
 */
export function labelPoint(points: Point[], bodies: Rect[], width: number, height: number): Point {
  const segments: { a: Point; b: Point; len: number }[] = [];
  for (let i = 1; i < points.length; i++) segments.push({ a: points[i - 1], b: points[i], len: Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) });
  segments.sort((p, q) => q.len - p.len);
  const at = (s: (typeof segments)[number], t: number) => ({ x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t });
  if (width > 0) {
    for (const s of segments) {
      for (const t of [0.5, 0.35, 0.65, 0.2, 0.8]) {
        const p = at(s, t);
        const box = { x: p.x - width / 2 - 2, y: p.y - height / 2 - 2, width: width + 4, height: height + 4 };
        if (!bodies.some((r) => intersects(r, box))) return p;
      }
    }
  }
  return segments.length ? at(segments[0], 0.5) : points[0];
}

/**
 * Route a cable between two terminals around the given component rectangles.
 * The rectangles may include the components the cable connects to.
 */
export function routeCable(source: RouteEnd, target: RouteEnd, components: (Rect | Obstacle)[], options: RouteOptions = {}): Route {
  const margin = options.margin ?? 12;
  const bendPenalty = options.bendPenalty ?? 40;
  const sDir = DIR[source.side];
  const tOut = DIR[target.side];
  const cores = components.map((c) => ('core' in c ? c.core : c));
  // A stub must not reach into a component standing close in front of the terminal:
  // stop it half way across the gap, so that two facing stubs do not overlap either.
  const clamp = (end: RouteEnd, dir: number, stub: number) => {
    let len = stub;
    for (const r of cores) {
      let gap = Infinity;
      if (dir === 0 && end.y > r.y && end.y < r.y + r.height && r.x >= end.x) gap = r.x - end.x;
      else if (dir === 2 && end.y > r.y && end.y < r.y + r.height && r.x + r.width <= end.x) gap = end.x - (r.x + r.width);
      else if (dir === 1 && end.x > r.x && end.x < r.x + r.width && r.y >= end.y) gap = r.y - end.y;
      else if (dir === 3 && end.x > r.x && end.x < r.x + r.width && r.y + r.height <= end.y) gap = end.y - (r.y + r.height);
      if (gap > 0 && gap / 2 < len) len = Math.max(4, gap / 2);
    }
    return len;
  };
  const sStub = clamp(source, sDir, Math.max(options.sourceStub ?? margin, margin));
  const tStub = clamp(target, tOut, Math.max(options.targetStub ?? margin, margin));
  const S = { x: round(source.x + DX[sDir] * sStub), y: round(source.y + DY[sDir] * sStub) };
  const T = { x: round(target.x + DX[tOut] * tStub), y: round(target.y + DY[tOut] * tStub) };
  // Keep clear of each component's terminal strips. Where a stub ends inside another component's
  // strip (parts placed close together) fall back to avoiding just its body, and where a stub is
  // inside the body itself (overlapping parts) that component cannot be routed around at all.
  const all: Rect[] = [];
  for (const c of components) {
    const o: Obstacle = 'core' in c ? c : { core: c, keepOut: c };
    const wide = inflate(o.keepOut, margin);
    const clearOf = (r: Rect) => !strictlyInside(S, r) && !strictlyInside(T, r);
    if (clearOf(wide)) all.push(wide);
    else {
      const body = inflate(o.core, 2);
      if (clearOf(body)) all.push(body);
    }
  }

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
  // Dragging one component re-routes every cable; most are untouched by it, so remember the answers.
  const cacheKey = `${S.x},${S.y},${sDir},${T.x},${T.y},${arrive},${bendPenalty}|${local.map((r) => `${r.x},${r.y},${r.width},${r.height}`).join(';')}`;
  let found = searchCache.get(cacheKey);
  if (found === undefined && !searchCache.has(cacheKey)) {
    found = search(S, sDir, T, arrive, local, bendPenalty) ?? (local.length < all.length ? search(S, sDir, T, arrive, all, bendPenalty) : undefined);
    if (searchCache.size > 4000) searchCache.clear();
    searchCache.set(cacheKey, found);
  }
  const middle = found ?? [S, { x: T.x, y: S.y }, T];
  const points = simplify([{ x: source.x, y: source.y }, ...middle, { x: target.x, y: target.y }]);
  const label = labelPoint(points, cores, options.labelWidth ?? 0, options.labelHeight ?? 14);
  return { points, path: pathFromPoints(points, options.cornerRadius ?? 6), labelX: label.x, labelY: label.y, clear: Boolean(found) };
}

/** Clearance and stub lengths for a cable, varied a little per cable and per terminal so parallel runs separate. */
/** Distance between parallel cables that share a run. */
export const TRACK_SPACING = 7;

export function routeOptionsFor(_cableId: string, sourceTerminal: string, targetTerminal: string): RouteOptions {
  const margin = 14;
  // The stub must carry the cable out through its own component's terminal strip. Stubs differ
  // by whole track spacings between terminals, so neighbouring cables start on separate tracks.
  return {
    margin,
    sourceStub: margin + TERMINAL_ZONE + (hashString(sourceTerminal) % 3) * TRACK_SPACING,
    targetStub: margin + TERMINAL_ZONE + (hashString(targetTerminal) % 3) * TRACK_SPACING,
  };
}

/** Grow a component's rectangle by the terminal strip on each side that has terminals. */
export function keepOutRect(core: Rect, sides: Iterable<RouteSide>, zone = TERMINAL_ZONE): Rect {
  const has = new Set(sides);
  const l = has.has('left') ? zone : 0;
  const r = has.has('right') ? zone : 0;
  const t = has.has('top') ? zone : 0;
  const b = has.has('bottom') ? zone : 0;
  return { x: core.x - l, y: core.y - t, width: core.width + l + r, height: core.height + t + b };
}

export interface CableToRoute {
  id: string;
  source: RouteEnd;
  target: RouteEnd;
  /** Stable names of the two terminals, e.g. component id and port */
  sourceTerminal: string;
  targetTerminal: string;
  labelWidth?: number;
}

interface Run {
  cable: number;
  /** Index of the run's first point in the cable's point list */
  index: number;
  horizontal: boolean;
  /** Position across the run (y of a horizontal run, x of a vertical one) */
  at: number;
  lo: number;
  hi: number;
  /** Runs that end on a terminal cannot be moved sideways */
  fixed: boolean;
  /** Which side the cable comes from and goes to, to order tracks with few crossings */
  order: number;
}

/**
 * Spread cables that share a run onto parallel tracks. Runs lying on the same
 * line and overlapping along it form a group; the group is laid out as evenly
 * spaced tracks centred on the original line. A run that ends on a terminal
 * stays where it is and the others take the tracks either side of it.
 */
export function separateOverlaps(routes: Point[][], bodies: Rect[], spacing = TRACK_SPACING): Point[][] {
  const out = routes.map((r) => r.map((p) => ({ ...p })));
  for (const horizontal of [true, false]) {
    const runs: Run[] = [];
    out.forEach((pts, cable) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const isH = Math.abs(a.y - b.y) < 0.01;
        if (isH !== horizontal || (isH && Math.abs(a.x - b.x) < 0.01)) continue;
        const before = pts[i - 1];
        const after = pts[i + 2];
        const side = (p: Point | undefined) => (p ? (horizontal ? p.y : p.x) : horizontal ? a.y : a.x);
        runs.push({
          cable,
          index: i,
          horizontal,
          at: horizontal ? a.y : a.x,
          lo: horizontal ? Math.min(a.x, b.x) : Math.min(a.y, b.y),
          hi: horizontal ? Math.max(a.x, b.x) : Math.max(a.y, b.y),
          fixed: i === 0 || i + 2 === pts.length,
          order: (side(before) + side(after)) / 2,
        });
      }
    });
    // Group runs that lie on the same line and overlap along it.
    const parent = runs.map((_, i) => i);
    const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    for (let i = 0; i < runs.length; i++) {
      for (let j = i + 1; j < runs.length; j++) {
        const a = runs[i];
        const b = runs[j];
        if (a.cable === b.cable || Math.abs(a.at - b.at) >= spacing / 2) continue;
        if (Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo) < 2) continue;
        parent[find(i)] = find(j);
      }
    }
    const groups = new Map<number, Run[]>();
    runs.forEach((r, i) => {
      const g = find(i);
      (groups.get(g) ?? groups.set(g, []).get(g)!).push(r);
    });
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const movable = group.filter((r) => !r.fixed).sort((a, b) => a.order - b.order || a.cable - b.cable);
      if (!movable.length) continue;
      const hasFixed = movable.length < group.length;
      const centre = group.find((r) => r.fixed)?.at ?? group.reduce((s, r) => s + r.at, 0) / group.length;
      movable.forEach((run, k) => {
        // Slots are centred on the line; with a fixed run in the middle the slot at zero is left to it.
        let slot = k - (movable.length - 1) / 2;
        if (hasFixed) slot = k < movable.length / 2 ? k - Math.ceil(movable.length / 2) : k - Math.floor(movable.length / 2) + 1;
        const moved = centre + slot * spacing;
        const pts = out[run.cable];
        const a = pts[run.index];
        const b = pts[run.index + 1];
        const box: Rect = horizontal ? { x: run.lo, y: moved - 1, width: run.hi - run.lo, height: 2 } : { x: moved - 1, y: run.lo, width: 2, height: run.hi - run.lo };
        if (bodies.some((r) => intersects(r, box))) return; // would run through a component: leave it
        if (horizontal) a.y = b.y = moved;
        else a.x = b.x = moved;
      });
    }
  }
  return out;
}

/**
 * Route every cable of a drawing: each one round the components, then cables
 * that ended up on the same run moved onto parallel tracks.
 */
export function routeAllCables(cables: CableToRoute[], components: Obstacle[]): Map<string, Route> {
  const bodies = components.map((c) => c.core);
  const first = cables.map((c) => routeCable(c.source, c.target, components, routeOptionsFor(c.id, c.sourceTerminal, c.targetTerminal)));
  const separated = separateOverlaps(first.map((r) => r.points), bodies);
  const result = new Map<string, Route>();
  // Labels are placed one after another, each clear of the components and of the labels before it.
  const taken = [...bodies];
  cables.forEach((c, i) => {
    const points = simplify(separated[i]);
    const width = c.labelWidth ?? 0;
    const label = labelPoint(points, taken, width, 14);
    if (width > 0) taken.push({ x: label.x - width / 2, y: label.y - 7, width, height: 14 });
    result.set(c.id, { points, path: pathFromPoints(points, 6), labelX: label.x, labelY: label.y, clear: first[i].clear });
  });
  return result;
}
