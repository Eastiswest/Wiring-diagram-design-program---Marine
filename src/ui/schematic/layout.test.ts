import { describe, expect, it } from 'vitest';
import { makeComponent, newProject } from '../../model/project';
import { nodeSize, portPositions, rotatedOrigin, studPosition } from './layout';

describe('rotation', () => {
  const p = newProject('t', {}, 'leisure');
  const battery = (rotation: 0 | 90 | 180 | 270) => ({ ...makeComponent(p, 'battery', 100, 100), rotation });

  it('swaps the size at a quarter turn and keeps it at a half turn', () => {
    const base = nodeSize(battery(0));
    expect(nodeSize(battery(90))).toEqual({ width: base.height, height: base.width });
    expect(nodeSize(battery(180))).toEqual(base);
  });

  it('moves terminals clockwise round the symbol and keeps them on its edge', () => {
    const side = (r: 0 | 90 | 180 | 270, id: string) => portPositions(battery(r)).find((x) => x.id === id)!.side;
    // The battery positive is on top, the negative underneath.
    expect([0, 90, 180, 270].map((r) => side(r as 0, 'pos'))).toEqual(['top', 'right', 'bottom', 'left']);
    expect([0, 90, 180, 270].map((r) => side(r as 0, 'neg'))).toEqual(['bottom', 'left', 'top', 'right']);
    for (const r of [0, 90, 180, 270] as const) {
      const c = makeComponent(p, 'inverter-charger', 0, 0);
      c.rotation = r;
      const { width, height } = nodeSize(c);
      for (const port of portPositions(c)) {
        const onEdge = { left: port.x === 0, right: port.x === width, top: port.y === 0, bottom: port.y === height }[port.side];
        expect(onEdge).toBe(true);
        expect(port.x).toBeGreaterThanOrEqual(0);
        expect(port.x).toBeLessThanOrEqual(width);
        expect(port.y).toBeGreaterThanOrEqual(0);
        expect(port.y).toBeLessThanOrEqual(height);
      }
    }
  });

  it('keeps the centre in place when turning', () => {
    const b = battery(0);
    const before = nodeSize(b);
    const origin = rotatedOrigin(b, 90);
    const after = nodeSize({ ...b, rotation: 90 });
    expect(origin.x + after.width / 2).toBeCloseTo(b.x + before.width / 2, -1);
    expect(origin.y + after.height / 2).toBeCloseTo(b.y + before.height / 2, -1);
  });

  it('keeps a stud fuse on the terminal of a rotated battery', () => {
    for (const r of [0, 90, 180, 270] as const) {
      const b = battery(r);
      const fuse = { ...makeComponent(p, 'terminal-fuse', 0, 0), rotation: r };
      Object.assign(fuse, studPosition(b, fuse));
      const bp = portPositions(b).find((x) => x.id === 'pos')!;
      const fp = portPositions(fuse).find((x) => x.id === 'in')!;
      expect(fuse.x + fp.x).toBeCloseTo(b.x + bp.x, 0);
      expect(fuse.y + fp.y).toBeCloseTo(b.y + bp.y, 0);
    }
  });
});
