import { BaseEdge, EdgeLabelRenderer, type Edge, type EdgeProps } from '@xyflow/react';
import { createContext, memo, useContext } from 'react';
import type { CableResult } from '../../calc/analysis';
import { CONDUCTOR_COLOURS } from '../../data/cableTables';
import type { Cable } from '../../model/types';
import { strokeForCsa } from './layout';
import { cableLabel } from './routeProject';
import type { Route } from './routing';

export type CableEdgeData = { cable: Cable; result?: CableResult; error: boolean; warning: boolean; showLabels: boolean };
export type CableEdgeType = Edge<CableEdgeData, 'cable'>;

/** Routes of every cable on the drawing, worked out together so that shared runs can be laid side by side. */
export const RoutesContext = createContext<Map<string, Route>>(new Map());

function CableEdgeInner(props: EdgeProps<CableEdgeType>) {
  const { id, sourceX, sourceY, targetX, targetY, data, selected, markerEnd } = props;
  const kind = data?.result?.kind ?? 'any';
  const colour = CONDUCTOR_COLOURS[kind]?.hex ?? '#888';
  const route = useContext(RoutesContext).get(id);
  const stud = Boolean(data?.result?.stud);
  const labelText = data?.showLabels && data.cable ? cableLabel(data.cable, data.result) : '';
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
            {labelText}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

export const CableEdge = memo(CableEdgeInner);
