import { CATALOGUE, isStudFuse, portsOf } from '../../model/catalogue';
import type { Component, PortDef, Project, Side } from '../../model/types';
import type { Rect } from './routing';

export interface NodeSize {
  width: number;
  height: number;
}

export interface PortPosition extends PortDef {
  /** Position relative to the node's top-left corner */
  x: number;
  y: number;
}

const PORT_PITCH = 20;

const quarterTurns = (component: Component) => (((component.rotation ?? 0) / 90) % 4 + 4) % 4;
const ROTATED_SIDE: Record<Side, Side> = { left: 'top', top: 'right', right: 'bottom', bottom: 'left' };

/** Size of the symbol as placed on the schematic, after rotation. */
export function nodeSize(component: Component): NodeSize {
  const base = baseSize(component);
  return quarterTurns(component) % 2 === 1 ? { width: base.height, height: base.width } : base;
}

/** Size of the symbol before rotation; the symbol itself is always drawn in this frame. */
export function baseSize(component: Component): NodeSize {
  const def = CATALOGUE[component.type];
  const ports = portsOf(component);
  const count = (side: Side) => ports.filter((p) => p.side === side).length;
  const vertical = Math.max(count('left'), count('right'));
  const horizontal = Math.max(count('top'), count('bottom'));
  return {
    width: Math.max(def.width, horizontal * PORT_PITCH + 24),
    height: Math.max(def.height, vertical * PORT_PITCH + 24),
  };
}

/** Terminal positions on the schematic, after rotation. */
export function portPositions(component: Component): PortPosition[] {
  const { width, height } = baseSize(component);
  let ports = basePortPositions(component);
  for (let i = 0; i < quarterTurns(component); i++) {
    // One clockwise quarter turn of a frame that is w wide and h high.
    const h = i % 2 === 0 ? height : width;
    ports = ports.map((p) => ({ ...p, x: h - p.y, y: p.x, side: ROTATED_SIDE[p.side] }));
  }
  return ports;
}

function basePortPositions(component: Component): PortPosition[] {
  const { width, height } = baseSize(component);
  const ports = portsOf(component);
  const out: PortPosition[] = [];
  for (const side of ['left', 'right', 'top', 'bottom'] as Side[]) {
    const list = ports.filter((p) => p.side === side);
    list.forEach((p, i) => {
      const t = (i + 1) / (list.length + 1);
      let x = 0;
      let y = 0;
      switch (side) {
        case 'left':
          x = 0;
          y = height * t;
          break;
        case 'right':
          x = width;
          y = height * t;
          break;
        case 'top':
          x = width * t;
          y = 0;
          break;
        case 'bottom':
          x = width * t;
          y = height;
          break;
      }
      out.push({ ...p, x, y });
    });
  }
  return out;
}

/** Stroke width used for a cable on the schematic, from its cross-section. */
export function strokeForCsa(csa?: number): number {
  if (!csa) return 1.5;
  if (csa <= 1.5) return 1.5;
  if (csa <= 6) return 2;
  if (csa <= 25) return 3;
  if (csa <= 70) return 4;
  return 5;
}

/** Position for a terminal fuse so that its stud port sits exactly on the battery's positive terminal. */
export function studPosition(battery: Component, fuse: Component): { x: number; y: number } {
  const bPos = portPositions(battery).find((p) => p.id === 'pos');
  const fStud = portPositions(fuse).find((p) => p.id === 'in');
  if (!bPos || !fStud) return { x: battery.x, y: battery.y };
  return { x: Math.round(battery.x + bPos.x - fStud.x), y: Math.round(battery.y + bPos.y - fStud.y) };
}

/** Terminal fuses bolted to a battery: connected to its positive by a zero-length stud link. */
export function attachedTerminalFuses(project: Project, batteryId: string): Component[] {
  const ids = new Set<string>();
  for (const w of project.cables) {
    if (w.params.lengthM > 0) continue;
    const ends = [w.from, w.to];
    const bat = ends.find((e) => e.component === batteryId && e.port === 'pos');
    const fuse = ends.find((e) => e.port === 'in' && isStudFuse(project.components.find((c) => c.id === e.component)?.type));
    if (bat && fuse) ids.add(fuse.component);
  }
  return project.components.filter((c) => ids.has(c.id));
}

/** Top-left corner that keeps a component's centre where it is when it is turned to a new rotation. */
export function rotatedOrigin(component: Component, rotation: 0 | 90 | 180 | 270): { x: number; y: number } {
  const before = nodeSize(component);
  const after = nodeSize({ ...component, rotation });
  const cx = component.x + before.width / 2;
  const cy = component.y + before.height / 2;
  return { x: Math.round((cx - after.width / 2) / 10) * 10, y: Math.round((cy - after.height / 2) / 10) * 10 };
}

/** Body and terminal keep-out rectangle of a component, for cable routing. */
export function routingObstacle(component: Component): { core: Rect; sides: Side[] } {
  return { core: { x: component.x, y: component.y, ...nodeSize(component) }, sides: [...new Set(portPositions(component).map((p) => p.side))] };
}
