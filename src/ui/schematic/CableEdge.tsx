import { BaseEdge, EdgeLabelRenderer, useInternalNode, type Edge, type EdgeProps, type InternalNode } from '@xyflow/react';
import { createContext, memo, useContext, useMemo } from 'react';
import type { CableResult } from '../../calc/analysis';
import { CONDUCTOR_COLOURS } from '../../data/cableTables';
import type { Cable } from '../../model/types';
import { strokeForCsa } from './layout';
import { routeCable, routeOptionsFor, type Rect, type RouteSide } from './routing';

/** Rectangles of every component on the drawing, for routing cables around them. */
export interface RoutingObstacles {
  rects: { id: string; rect: Rect }[];
  /** Changes whenever any rectangle changes */
  key: string;
}
export const RoutingContext = createContext<RoutingObstacles>({ rects: [], key: '' });

/** Live rectangle of a node, so a cable follows its own components while they are dragged. */
function liveRect(node: InternalNode | undefined): Rect | undefined {
  if (!node) return undefined;
  const width = node.measured?.width ?? node.width;
  const height = node.measured?.height ?? node.height;
  if (!width || !height) return undefined;
  return { x: node.internals.positionAbsolute.x, y: node.internals.positionAbsolute.y, width, height };
}

export type CableEdgeData = { cable: Cable; result?: CableResult; error: boolean; warning: boolean; showLabels: boolean };
export type CableEdgeType = Edge<CableEdgeData, 'cable'>;

export function cableLabel(cable: Cable, result?: CableResult): string {
  const parts = [cable.params.tag];
  if (result?.stud) parts.push('stud');
  if (result?.csa) parts.push(`${result.csa} mm²${result.manual ? '' : '*'}`);
  if (cable.params.lengthM) parts.push(`${cable.params.lengthM} m`);
  return parts.join(' · ');
}

function CableEdgeInner(props: EdgeProps<CableEdgeType>) {
  const { id, source, target, sourceHandleId, targetHandleId, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, selected, markerEnd } = props;
  const kind = data?.result?.kind ?? 'any';
  const colour = CONDUCTOR_COLOURS[kind]?.hex ?? '#888';
  const obstacles = useContext(RoutingContext);
  const src = liveRect(useInternalNode(source));
  const tgt = liveRect(useInternalNode(target));
  const srcKey = src ? `${src.x},${src.y},${src.width},${src.height}` : '';
  const tgtKey = tgt ? `${tgt.x},${tgt.y},${tgt.width},${tgt.height}` : '';
  const stud = Boolean(data?.result?.stud);
  const route = useMemo(() => {
    if (stud) return undefined;
    const rects = obstacles.rects.filter((o) => o.id !== source && o.id !== target).map((o) => o.rect);
    if (src) rects.push(src);
    if (tgt && target !== source) rects.push(tgt);
    return routeCable(
      { x: sourceX, y: sourceY, side: sourcePosition as RouteSide },
      { x: targetX, y: targetY, side: targetPosition as RouteSide },
      rects,
      routeOptionsFor(id, `${source}:${sourceHandleId}`, `${target}:${targetHandleId}`),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stud, obstacles.key, srcKey, tgtKey, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, id, source, target, sourceHandleId, targetHandleId]);
  if (stud || !route) {
    // Stud link: straight, heavy, unlabelled. Invisible when the fuse sits on the terminal.
    const path = `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
    return (
      <>
        {selected ? <BaseEdge path={path} style={{ stroke: '#2563eb', strokeWidth: 10, opacity: 0.35 }} /> : null}
        <BaseEdge path={path} style={{ stroke: '#6b7280', strokeWidth: 6, strokeLinecap: 'round' }} interactionWidth={16} />
      </>
    );
  }
  const { path, labelX, labelY } = route;
  const width = strokeForCsa(data?.result?.csa);
  return (
    <>
      {selected ? <BaseEdge path={path} style={{ stroke: '#2563eb', strokeWidth: width + 4, opacity: 0.35 }} /> : null}
      {data?.error ? <BaseEdge path={path} style={{ stroke: '#dc2626', strokeWidth: width + 4, opacity: 0.3 }} /> : null}
      <BaseEdge path={path} markerEnd={markerEnd} style={{ stroke: colour, strokeWidth: width }} interactionWidth={16} />
      {data?.showLabels && data.cable ? (
        <EdgeLabelRenderer>
          <div
            className={`edge-label${data.error ? ' edge-label-error' : data.warning ? ' edge-label-warning' : ''}`}
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {cableLabel(data.cable, data.result)}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

export const CableEdge = memo(CableEdgeInner);
