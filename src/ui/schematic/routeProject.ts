import type { CableResult } from '../../calc/analysis';
import type { Cable, Component } from '../../model/types';
import { portPositions, routingObstacle } from './layout';
import { keepOutRect, routeAllCables, type CableToRoute, type Route } from './routing';

/** Text shown on a cable: tag, size (* = sized automatically) and length. */
export function cableLabel(cable: Cable, result?: CableResult): string {
  const parts = [cable.params.tag];
  if (result?.stud) parts.push('stud');
  // '*' = sized automatically; '?' = automatic but provisional, because the circuit is not complete.
  if (result?.csa) parts.push(`${result.csa} mm²${result.manual ? '' : result.provisional ? '?' : '*'}`);
  if (cable.params.lengthM) parts.push(`${cable.params.lengthM} m`);
  return parts.join(' · ');
}

/** Approximate width of a label on the drawing, for placing it clear of components. */
export const labelWidth = (text: string) => text.length * 5 + 10;

/**
 * Routes for every cable of a drawing, from the components as placed. Stud
 * links are left out: they are drawn as a straight stub.
 */
export function routeProject(components: Component[], cables: Cable[], results: Map<string, CableResult>, withLabels: boolean): Map<string, Route> {
  const byId = new Map(components.map((c) => [c.id, c]));
  const ports = new Map(components.map((c) => [c.id, portPositions(c)]));
  const obstacles = components.map((c) => {
    const o = routingObstacle(c);
    return { core: o.core, keepOut: keepOutRect(o.core, o.sides) };
  });
  const list: CableToRoute[] = [];
  for (const w of cables) {
    const a = byId.get(w.from.component);
    const b = byId.get(w.to.component);
    const pa = ports.get(w.from.component)?.find((p) => p.id === w.from.port);
    const pb = ports.get(w.to.component)?.find((p) => p.id === w.to.port);
    const result = results.get(w.id);
    if (!a || !b || !pa || !pb || result?.stud) continue;
    list.push({
      id: w.id,
      source: { x: a.x + pa.x, y: a.y + pa.y, side: pa.side },
      target: { x: b.x + pb.x, y: b.y + pb.y, side: pb.side },
      sourceTerminal: `${a.id}:${pa.id}`,
      targetTerminal: `${b.id}:${pb.id}`,
      labelWidth: withLabels ? labelWidth(cableLabel(w, result)) : 0,
    });
  }
  return routeAllCables(list, obstacles);
}
