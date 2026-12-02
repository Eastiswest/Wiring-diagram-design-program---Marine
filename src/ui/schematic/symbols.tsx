import { createContext, useContext, type ReactElement } from 'react';
import { CLB_BLOCKS } from '../../model/catalogue';
import type { Component } from '../../model/types';

/** Rotation of the symbol being drawn, so that text can stay readable. */
const RotationContext = createContext(0);

interface Props {
  component: Component;
  width: number;
  height: number;
}

const stroke = 'var(--symbol-stroke, #1f2937)';
const fill = 'var(--symbol-fill, #ffffff)';

function Box({ width, height, rx = 4 }: { width: number; height: number; rx?: number }) {
  return <rect x={1} y={1} width={width - 2} height={height - 2} rx={rx} fill={fill} stroke={stroke} strokeWidth={1.5} />;
}

function Text({ x, y, children, size = 11, anchor = 'middle', weight }: { x: number; y: number; children: string; size?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }) {
  // Upside-down text is turned back upright; at a quarter turn it reads along the symbol, as on a drawing.
  const flipped = useContext(RotationContext) === 180;
  const a = flipped ? (anchor === 'start' ? 'end' : anchor === 'end' ? 'start' : 'middle') : anchor;
  return (
    <text x={x} y={y} fontSize={size} textAnchor={a} fontFamily="Inter, system-ui, sans-serif" fill={stroke} fontWeight={weight} transform={flipped ? `rotate(180 ${x} ${y})` : undefined} dy={flipped ? size * 0.7 : undefined}>
      {children}
    </text>
  );
}

/**
 * Draw the schematic symbol for a component at its rotation. `width` and
 * `height` are the placed (rotated) size. Pure SVG so it is reused for export.
 */
export function Symbol({ component, width, height }: Props): ReactElement {
  const rotation = component.rotation ?? 0;
  const quarter = rotation === 90 || rotation === 270;
  const w = quarter ? height : width;
  const h = quarter ? width : height;
  const transform = rotation === 90 ? `translate(${h} 0) rotate(90)` : rotation === 180 ? `translate(${w} ${h}) rotate(180)` : rotation === 270 ? `translate(0 ${w}) rotate(270)` : undefined;
  return (
    <RotationContext.Provider value={rotation}>
      <g transform={transform}>
        <BaseSymbol component={component} width={w} height={h} />
      </g>
    </RotationContext.Provider>
  );
}

function BaseSymbol({ component, width, height }: Props): ReactElement {
  const p = component.params;
  const cx = width / 2;
  const cy = height / 2;
  const title = <Text x={cx} y={height - 6} size={10}>{p.name}</Text>;
  const ref = <Text x={6} y={12} size={10} anchor="start" weight={600}>{component.ref}</Text>;
  switch (component.type) {
    case 'battery': {
      const plates = [];
      for (let i = 0; i < 3; i++) {
        const y = cy - 16 + i * 12;
        plates.push(<line key={`l${i}`} x1={cx - 18} x2={cx + 18} y1={y} y2={y} stroke={stroke} strokeWidth={3} />);
        plates.push(<line key={`s${i}`} x1={cx - 8} x2={cx + 8} y1={y + 6} y2={y + 6} stroke={stroke} strokeWidth={1.5} />);
      }
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          {plates}
          <Text x={width - 6} y={12} size={10} anchor="end">{`${p.voltage ?? ''} V ${p.capacityAh ?? ''} Ah`}</Text>
          <Text x={width - 6} y={24} size={9} anchor="end">{(p.chemistry ?? '').toUpperCase()}</Text>
          {title}
        </g>
      );
    }
    case 'alternator':
    case 'generator':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <circle cx={cx} cy={cy - 4} r={18} fill="none" stroke={stroke} strokeWidth={1.5} />
          <Text x={cx} y={cy} size={13} weight={600}>{component.type === 'alternator' ? 'G' : 'G~'}</Text>
          <Text x={width - 6} y={12} size={10} anchor="end">{component.type === 'alternator' ? `${p.ratedA ?? ''} A` : `${((p.ratedW ?? 0) / 1000).toFixed(1)} kW`}</Text>
          {title}
        </g>
      );
    case 'solar-array':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <rect x={cx - 22} y={cy - 18} width={44} height={28} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 22} y1={cy - 4} x2={cx + 22} y2={cy - 4} stroke={stroke} />
          <line x1={cx - 7} y1={cy - 18} x2={cx - 7} y2={cy + 10} stroke={stroke} />
          <line x1={cx + 7} y1={cy - 18} x2={cx + 7} y2={cy + 10} stroke={stroke} />
          <Text x={width - 6} y={12} size={10} anchor="end">{`${p.ratedW ?? ''} W`}</Text>
          {title}
        </g>
      );
    case 'mppt':
    case 'dcdc':
    case 'charger':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <rect x={cx - 20} y={cy - 16} width={40} height={28} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 20} y1={cy + 12} x2={cx + 20} y2={cy - 16} stroke={stroke} />
          <Text x={cx - 10} y={cy - 4} size={9}>{component.type === 'charger' ? '~' : '='}</Text>
          <Text x={cx + 10} y={cy + 9} size={9}>=</Text>
          <Text x={width - 6} y={12} size={10} anchor="end">{`${p.ratedA ?? ''} A`}</Text>
          {component.type === 'dcdc' ? <Text x={width - 6} y={24} size={8} anchor="end">{p.isolated === false ? 'NON-ISOLATED' : 'ISOLATED'}</Text> : null}
          {title}
        </g>
      );
    case 'split-charge-relay': {
      const y = 30;
      const coilY = 44;
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <Text x={cx} y={12} size={7}>{p.relayType === 'ignition' ? 'SPLIT CHG' : 'VSR'}</Text>
          <Text x={width - 4} y={12} size={9} anchor="end">{`${p.ratedA ?? ''} A`}</Text>
          <line x1={8} y1={y} x2={cx - 10} y2={y} stroke={stroke} strokeWidth={2} />
          <line x1={cx - 10} y1={y} x2={cx + 9} y2={y - 10} stroke={stroke} strokeWidth={2} />
          <line x1={cx + 10} y1={y} x2={width - 8} y2={y} stroke={stroke} strokeWidth={2} />
          <circle cx={cx - 10} cy={y} r={2.5} fill={stroke} />
          <circle cx={cx + 10} cy={y} r={2.5} fill={stroke} />
          <line x1={cx} y1={y - 5} x2={cx} y2={coilY} stroke={stroke} strokeDasharray="2 2" />
          <rect x={cx - 10} y={coilY} width={20} height={11} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 10} y1={coilY + 11} x2={cx + 10} y2={coilY} stroke={stroke} strokeWidth={1} />
          <polyline points={`${cx - 10},${coilY + 5.5} ${width / 3},${coilY + 5.5} ${width / 3},${height}`} fill="none" stroke={stroke} strokeWidth={1.2} strokeDasharray={p.relayType === 'ignition' ? undefined : '3 2'} />
          <polyline points={`${cx + 10},${coilY + 5.5} ${(2 * width) / 3},${coilY + 5.5} ${(2 * width) / 3},${height}`} fill="none" stroke={stroke} strokeWidth={1.2} />
        </g>
      );
    }
    case 'inverter':
    case 'inverter-charger':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <rect x={cx - 22} y={cy - 18} width={44} height={32} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 22} y1={cy + 14} x2={cx + 22} y2={cy - 18} stroke={stroke} />
          <Text x={cx - 11} y={cy - 4} size={10}>=</Text>
          <Text x={cx + 11} y={cy + 10} size={10}>~</Text>
          <Text x={width - 6} y={12} size={10} anchor="end">{`${((p.ratedW ?? 0) / 1000).toFixed(1)} kW${p.chargerA ? ` / ${p.chargerA} A` : ''}`}</Text>
          {title}
        </g>
      );
    case 'battery-switch':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <line x1={10} y1={cy} x2={cx - 10} y2={cy} stroke={stroke} strokeWidth={2} />
          <line x1={cx - 10} y1={cy} x2={cx + 10} y2={cy - 12} stroke={stroke} strokeWidth={2} />
          <line x1={cx + 10} y1={cy} x2={width - 10} y2={cy} stroke={stroke} strokeWidth={2} />
          <circle cx={cx - 10} cy={cy} r={2.5} fill={stroke} />
          <circle cx={cx + 10} cy={cy} r={2.5} fill={stroke} />
          <Text x={width - 4} y={12} size={9} anchor="end">{`${p.ratedA ?? ''} A`}</Text>
        </g>
      );
    case 'remote-isolator': {
      const y = 28;
      const open = p.closed === false;
      const coilY = 46;
      // Terminals along the bottom: SW+ (fused switch supply), CTRL, GND.
      const swX = width / 4;
      const ctrlX = width / 2;
      const gndX = (3 * width) / 4;
      const coilX = (ctrlX + gndX) / 2;
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <Text x={cx - 4} y={12} size={6}>REMOTE</Text>
          <Text x={width - 4} y={12} size={9} anchor="end">{`${p.ratedA ?? ''} A`}</Text>
          <line x1={8} y1={y} x2={cx - 10} y2={y} stroke={stroke} strokeWidth={2} />
          <line x1={cx - 10} y1={y} x2={cx + 10} y2={open ? y - 11 : y - 3} stroke={stroke} strokeWidth={2} />
          <line x1={cx + 10} y1={y} x2={width - 8} y2={y} stroke={stroke} strokeWidth={2} />
          <circle cx={cx - 10} cy={y} r={2.5} fill={stroke} />
          <circle cx={cx + 10} cy={y} r={2.5} fill={stroke} />
          {/* Internal fuse from the battery side to the switch supply terminal */}
          <line x1={swX} y1={y} x2={swX} y2={height} stroke={stroke} strokeWidth={1.2} />
          <circle cx={swX} cy={y} r={1.8} fill={stroke} />
          <rect x={swX - 3.5} y={coilY - 2} width={7} height={15} fill={fill} stroke={stroke} strokeWidth={1.2} />
          <line x1={swX} y1={coilY - 2} x2={swX} y2={coilY + 13} stroke={stroke} strokeWidth={1} />
          {/* Actuator coil between CTRL and GND */}
          <line x1={cx} y1={y - 2} x2={cx} y2={coilY - 6} stroke={stroke} strokeDasharray="2 2" />
          <line x1={cx} y1={coilY - 6} x2={coilX} y2={coilY - 6} stroke={stroke} strokeDasharray="2 2" />
          <line x1={coilX} y1={coilY - 6} x2={coilX} y2={coilY} stroke={stroke} strokeDasharray="2 2" />
          <rect x={coilX - 9} y={coilY} width={18} height={10} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={coilX - 9} y1={coilY + 10} x2={coilX + 9} y2={coilY} stroke={stroke} strokeWidth={1} />
          <polyline points={`${coilX - 9},${coilY + 5} ${ctrlX},${coilY + 5} ${ctrlX},${height}`} fill="none" stroke={stroke} strokeWidth={1.2} />
          <polyline points={`${coilX + 9},${coilY + 5} ${gndX},${coilY + 5} ${gndX},${height}`} fill="none" stroke={stroke} strokeWidth={1.2} />
        </g>
      );
    }
    case 'battery-selector-12':
    case 'battery-selector': {
      const hasBoth = component.type === 'battery-selector';
      const pos = p.position ?? (hasBoth ? 'both' : '1');
      const angle = { off: 90, '1': 225, '2': 315, both: 270 }[pos];
      const rad = (angle * Math.PI) / 180;
      const kx = cx + 14 * Math.cos(rad);
      const ky = cy - 4 + 14 * Math.sin(rad);
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <circle cx={cx} cy={cy - 4} r={17} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={cx} y1={cy - 4} x2={kx} y2={ky} stroke={stroke} strokeWidth={3} strokeLinecap="round" />
          <Text x={cx - 20} y={cy - 22} size={7}>1</Text>
          <Text x={cx + 20} y={cy - 22} size={7}>2</Text>
          {hasBoth ? <Text x={cx} y={cy - 24} size={7}>BOTH</Text> : null}
          <Text x={cx} y={cy + 18} size={7}>OFF</Text>
          <Text x={width - 4} y={12} size={9} anchor="end">{`${p.ratedA ?? ''} A`}</Text>
          <Text x={cx} y={height - 4} size={9} weight={600}>{pos.toUpperCase()}</Text>
        </g>
      );
    }
    case 'fuse':
      return (
        <g>
          <Box width={width} height={height} />
          <rect x={10} y={cy - 6} width={width - 20} height={12} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={6} y1={cy} x2={width - 6} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <Text x={cx} y={cy - 9} size={9} weight={600}>{`${component.ref} ${p.rating ?? ''} A`}</Text>
          <Text x={cx} y={height - 3} size={8}>{p.protectionType ?? ''}</Text>
        </g>
      );
    case 'terminal-fuse':
      return (
        <g>
          <rect x={cx - 9} y={10} width={18} height={height - 22} rx={3} fill={fill} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx} y1={2} x2={cx} y2={10} stroke={stroke} strokeWidth={2} />
          <line x1={cx} y1={12} x2={cx} y2={height - 14} stroke={stroke} strokeWidth={1.5} />
          <circle cx={cx} cy={height - 7} r={6} fill={fill} stroke={stroke} strokeWidth={2} />
          <Text x={cx + 12} y={cy - 4} size={9} weight={600} anchor="start">{component.ref}</Text>
          <Text x={cx + 12} y={cy + 7} size={8} anchor="start">{`${p.rating ?? ''} A`}</Text>
          <Text x={cx - 12} y={cy + 2} size={7} anchor="end">MRBF</Text>
        </g>
      );
    case 'terminal-fuse-block': {
      const circuits = p.circuits ?? [];
      const barY = height - 20;
      const xs = circuits.map((_, i) => (width * (i + 1)) / (circuits.length + 1));
      const left = Math.min(cx, ...xs);
      const right = Math.max(cx, ...xs);
      return (
        <g>
          <line x1={left - 8} y1={barY} x2={right + 8} y2={barY} stroke={stroke} strokeWidth={4} strokeLinecap="round" />
          {xs.map((x, i) => (
            <g key={circuits[i].id}>
              <line x1={x} y1={2} x2={x} y2={barY} stroke={stroke} strokeWidth={1.5} />
              <rect x={x - 6} y={12} width={12} height={barY - 20} rx={2} fill={fill} stroke={stroke} strokeWidth={1.5} />
              <line x1={x} y1={14} x2={x} y2={barY - 10} stroke={stroke} strokeWidth={1.2} />
            </g>
          ))}
          <line x1={cx} y1={barY} x2={cx} y2={height - 12} stroke={stroke} strokeWidth={2} />
          <circle cx={cx} cy={height - 7} r={6} fill={fill} stroke={stroke} strokeWidth={2} />
          <Text x={right + 14} y={barY + 3} size={8} weight={600} anchor="start">{component.ref}</Text>
          <Text x={right + 14} y={barY + 13} size={7} anchor="start">MRBF</Text>
        </g>
      );
    }
    case 'breaker':
      return (
        <g>
          <Box width={width} height={height} />
          <line x1={6} y1={cy} x2={cx - 8} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy - 10} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 8} y1={cy} x2={width - 6} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 5} y1={cy - 13} x2={cx + 11} y2={cy - 7} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 11} y1={cy - 13} x2={cx + 5} y2={cy - 7} stroke={stroke} strokeWidth={1.5} />
          <Text x={cx} y={height - 3} size={9} weight={600}>{`${component.ref} ${p.rating ?? ''} A`}</Text>
        </g>
      );
    case 'busbar':
    case 'bonding-bus':
      return (
        <g>
          <rect x={cx - 5} y={6} width={10} height={height - 12} fill={stroke} />
          <Text x={cx} y={height + 12} size={9} weight={600}>{`${component.ref} ${p.name}`}</Text>
        </g>
      );
    case 'dc-panel':
    case 'ac-panel': {
      const circuits = p.circuits ?? [];
      return (
        <g>
          <Box width={width} height={height} rx={2} />
          {ref}
          <Text x={width - 6} y={12} size={10} anchor="end">{p.name}</Text>
          <line x1={2} y1={18} x2={width - 2} y2={18} stroke={stroke} />
          {circuits.map((c, i) => {
            const y = (height * (i + 1)) / (circuits.length + 1);
            return (
              <g key={c.id}>
                <line x1={width - 34} y1={y} x2={width - 26} y2={y - 5} stroke={stroke} strokeWidth={1.2} />
                <line x1={width - 26} y1={y} x2={width - 6} y2={y} stroke={stroke} strokeWidth={1.2} />
                <Text x={width - 38} y={y + 3} size={8} anchor="end">{`${c.name} ${c.rating}A`}</Text>
              </g>
            );
          })}
        </g>
      );
    }
    case 'clb-block': {
      const block = CLB_BLOCKS[p.model ?? '5050'] ?? CLB_BLOCKS['5050'];
      const circuits = p.circuits ?? [];
      const n = circuits.length;
      // Terminal rows match the port layout: evenly spaced down each side.
      const rightCount = block.independent ? n : 2 * n;
      const rightY = (k: number) => (height * (k + 1)) / (rightCount + 1);
      const leftY = (k: number, count: number) => (height * (k + 1)) / (count + 1);
      const busX = 26;
      const negX = width - 16;
      return (
        <g>
          <Box width={width} height={height} rx={2} />
          <Text x={cx} y={11} size={8} weight={600}>{`${component.ref} · Blue Sea ${p.model ?? ''}`}</Text>
          {block.independent ? null : (
            <>
              <line x1={busX} y1={rightY(0)} x2={busX} y2={Math.max(rightY(2 * n - 2), leftY(0, 2))} stroke={stroke} strokeWidth={3} />
              <line x1={2} y1={leftY(0, 2)} x2={busX} y2={leftY(0, 2)} stroke={stroke} strokeWidth={1.5} />
              <line x1={negX} y1={rightY(1)} x2={negX} y2={rightY(2 * n - 1)} stroke={stroke} strokeWidth={2} strokeDasharray="4 2" />
              <polyline points={`2,${leftY(1, 2)} 14,${leftY(1, 2)} 14,${height - 6} ${negX},${height - 6} ${negX},${rightY(2 * n - 1)}`} fill="none" stroke={stroke} strokeWidth={1.2} strokeDasharray="4 2" />
            </>
          )}
          {circuits.map((c, i) => {
            const y = block.independent ? rightY(i) : rightY(2 * i);
            const x1 = block.independent ? 2 : busX;
            const bx = cx - 4;
            return (
              <g key={c.id}>
                <line x1={x1} y1={y} x2={bx - 12} y2={y} stroke={stroke} strokeWidth={1.2} />
                <rect x={bx - 12} y={y - 5} width={24} height={10} rx={2} fill={fill} stroke={stroke} strokeWidth={1.2} />
                <Text x={bx} y={y + 3} size={7}>{c.rating ? `${c.rating}A` : '-'}</Text>
                <line x1={bx + 12} y1={y} x2={width - 2} y2={y} stroke={stroke} strokeWidth={1.2} />
                {block.independent ? null : <line x1={negX} y1={rightY(2 * i + 1)} x2={width - 2} y2={rightY(2 * i + 1)} stroke={stroke} strokeWidth={1} strokeDasharray="4 2" />}
                {block.independent && c.linkNext && circuits[i + 1] ? <line x1={12} y1={y} x2={12} y2={rightY(i + 1)} stroke={stroke} strokeWidth={3} strokeLinecap="round" /> : null}
              </g>
            );
          })}
        </g>
      );
    }
    case 'shunt':
      return (
        <g>
          <Box width={width} height={height} />
          <rect x={cx - 14} y={cy - 4} width={28} height={8} fill={stroke} />
          <line x1={6} y1={cy} x2={width - 6} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <Text x={cx} y={height - 3} size={8}>{`${component.ref} ${p.ratedA ?? ''} A`}</Text>
        </g>
      );
    case 'dc-load':
    case 'ac-load':
    case 'n2k-power': {
      const amps = p.amps ?? (p.watts ?? 0) / (p.voltage ?? 12);
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <rect x={cx - 14} y={cy - 12} width={28} height={12} fill="none" stroke={stroke} strokeWidth={1.5} />
          <Text x={width - 6} y={12} size={10} anchor="end">{p.watts ? `${p.watts} W` : `${amps.toFixed(1)} A`}</Text>
          {p.critical ? <Text x={width - 6} y={24} size={8} anchor="end">CRITICAL</Text> : null}
          {title}
        </g>
      );
    }
    case 'starter':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <circle cx={cx} cy={cy - 2} r={13} fill="none" stroke={stroke} strokeWidth={1.5} />
          <Text x={cx} y={cy + 3} size={12} weight={700}>M</Text>
          <Text x={width - 6} y={12} size={10} anchor="end">{`${p.amps ?? ''} A crank`}</Text>
          {title}
        </g>
      );
    case 'ac-socket':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <circle cx={cx} cy={cy - 4} r={11} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 5} y1={cy - 8} x2={cx - 5} y2={cy} stroke={stroke} strokeWidth={2} />
          <line x1={cx + 5} y1={cy - 8} x2={cx + 5} y2={cy} stroke={stroke} strokeWidth={2} />
          {title}
        </g>
      );
    case 'shore-inlet':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <circle cx={cx} cy={cy - 2} r={14} fill="none" stroke={stroke} strokeWidth={1.5} />
          <circle cx={cx - 5} cy={cy - 6} r={2} fill={stroke} />
          <circle cx={cx + 5} cy={cy - 6} r={2} fill={stroke} />
          <circle cx={cx} cy={cy + 4} r={2} fill={stroke} />
          <Text x={width - 6} y={12} size={10} anchor="end">{`${p.ratedA ?? ''} A`}</Text>
          {title}
        </g>
      );
    case 'galvanic-isolator':
      return (
        <g>
          <Box width={width} height={height} />
          <polygon points={`${cx - 12},${cy - 8} ${cx - 12},${cy + 8} ${cx},${cy}`} fill="none" stroke={stroke} strokeWidth={1.5} />
          <polygon points={`${cx + 12},${cy - 8} ${cx + 12},${cy + 8} ${cx},${cy}`} fill="none" stroke={stroke} strokeWidth={1.5} />
          <line x1={6} y1={cy} x2={cx - 12} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 12} y1={cy} x2={width - 6} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <Text x={cx} y={height - 3} size={8}>{`${component.ref} GI`}</Text>
        </g>
      );
    case 'isolation-transformer':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <circle cx={cx - 9} cy={cy - 4} r={13} fill="none" stroke={stroke} strokeWidth={1.5} />
          <circle cx={cx + 9} cy={cy - 4} r={13} fill="none" stroke={stroke} strokeWidth={1.5} />
          {title}
        </g>
      );
    case 'rcd':
    case 'ac-breaker-2p':
      return (
        <g>
          <Box width={width} height={height} />
          <line x1={6} y1={cy - 8} x2={cx - 8} y2={cy - 8} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 8} y1={cy - 8} x2={cx + 8} y2={cy - 16} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 8} y1={cy - 8} x2={width - 6} y2={cy - 8} stroke={stroke} strokeWidth={1.5} />
          <line x1={6} y1={cy + 8} x2={cx - 8} y2={cy + 8} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 8} y1={cy + 8} x2={cx + 8} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 8} y1={cy + 8} x2={width - 6} y2={cy + 8} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx} y1={cy - 12} x2={cx} y2={cy + 4} stroke={stroke} strokeDasharray="2 2" />
          <Text x={cx} y={height - 3} size={8} weight={600}>{`${component.ref} ${p.rating ?? ''}A${component.type === 'rcd' ? ` ${p.sensitivityMa ?? ''}mA` : ''}`}</Text>
        </g>
      );
    case 'transfer-switch':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <line x1={cx - 16} y1={cy - 10} x2={cx} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 16} y1={cy + 10} x2={cx - 6} y2={cy + 4} stroke={stroke} strokeWidth={1.5} strokeDasharray="3 2" />
          <line x1={cx} y1={cy} x2={cx + 18} y2={cy} stroke={stroke} strokeWidth={1.5} />
          {title}
        </g>
      );
    case 'earth-plate':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <line x1={cx - 14} y1={cy} x2={cx + 14} y2={cy} stroke={stroke} strokeWidth={2} />
          <line x1={cx - 9} y1={cy + 5} x2={cx + 9} y2={cy + 5} stroke={stroke} strokeWidth={2} />
          <line x1={cx - 4} y1={cy + 10} x2={cx + 4} y2={cy + 10} stroke={stroke} strokeWidth={2} />
          <line x1={cx} y1={cy - 12} x2={cx} y2={cy} stroke={stroke} strokeWidth={2} />
          {title}
        </g>
      );
    case 'anode':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <ellipse cx={cx + 4} cy={cy} rx={16} ry={7} fill="none" stroke={stroke} strokeWidth={1.5} />
          {title}
        </g>
      );
    case 'underwater-metal':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <path d={`M${cx - 12} ${cy + 2} q6 -8 12 0 t12 0`} fill="none" stroke={stroke} strokeWidth={1.5} />
          {title}
        </g>
      );
    case 'n2k-backbone':
      return (
        <g>
          <rect x={4} y={cy - 5} width={width - 8} height={10} rx={3} fill="#5b8def" stroke={stroke} />
          <Text x={cx} y={cy - 9} size={10} weight={600}>{`${component.ref} ${p.name}`}</Text>
        </g>
      );
    case 'n2k-device':
      return (
        <g>
          <Box width={width} height={height} />
          {ref}
          <Text x={cx} y={cy + 6} size={10}>{p.name}</Text>
        </g>
      );
    case 'control-switch': {
      // Changeover contact: COM on the left, NO above NC on the right, in line with the terminals.
      const released = p.closed === false;
      const yNo = height / 3;
      const yNc = (2 * height) / 3;
      return (
        <g>
          <Box width={width} height={height} />
          <line x1={6} y1={cy} x2={cx - 9} y2={cy} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx - 9} y1={cy} x2={cx + 9} y2={released ? yNc : yNo} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 9} y1={yNo} x2={width - 6} y2={yNo} stroke={stroke} strokeWidth={1.5} />
          <line x1={cx + 9} y1={yNc} x2={width - 6} y2={yNc} stroke={stroke} strokeWidth={1.5} />
          <circle cx={cx - 9} cy={cy} r={2} fill={stroke} />
          <circle cx={cx + 9} cy={yNo} r={2} fill={stroke} />
          <circle cx={cx + 9} cy={yNc} r={2} fill={stroke} />
          <Text x={cx - 4} y={10} size={8} weight={600}>{component.ref}</Text>
          <Text x={cx} y={height + 11} size={8}>{p.name}</Text>
        </g>
      );
    }
    case 'terminal-block':
      return (
        <g>
          <Box width={width} height={height} rx={2} />
          <Text x={cx} y={height + 12} size={9} weight={600}>{`${component.ref} ${p.name}`}</Text>
        </g>
      );
    case 'junction':
      return <circle cx={cx} cy={cy} r={5} fill={stroke} />;
  }
}
