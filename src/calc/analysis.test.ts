import { describe, expect, it } from 'vitest';
import { demoProject } from '../model/demo';
import { makeCable, makeComponent, newProject } from '../model/project';
import { analyse, sizeForCurrent } from './analysis';
import { portsOf } from '../model/catalogue';
import { studPosition } from '../ui/schematic/layout';
import { ambientFactor, bundlingFactor } from '../data/cableTables';

describe('cable tables', () => {
  it('derates for bundling and ambient temperature', () => {
    expect(bundlingFactor(1)).toBe(1);
    expect(bundlingFactor(3)).toBe(0.7);
    expect(bundlingFactor(30)).toBe(0.38);
    expect(ambientFactor(30, 105)).toBe(1);
    expect(ambientFactor(60, 105)).toBeCloseTo(Math.sqrt(45 / 75), 5);
  });

  it('picks the smallest size that carries the current', () => {
    const p = newProject('t', {}, 'leisure');
    const cable = makeCable(p, { component: 'a', port: 'x' }, { component: 'b', port: 'y' }, { insulationTemp: 105 });
    expect(sizeForCurrent(10, cable, p.rulebook)).toBe(1);
    expect(sizeForCurrent(30, cable, p.rulebook)).toBe(2.5);
    expect(sizeForCurrent(200, cable, p.rulebook)).toBe(50);
    const engine = makeCable(p, { component: 'a', port: 'x' }, { component: 'b', port: 'y' }, { insulationTemp: 105, inEngineSpace: true });
    expect(sizeForCurrent(30, engine, p.rulebook)).toBe(2.5);
    expect(sizeForCurrent(35, engine, p.rulebook)).toBe(4);
  });
});

describe('simple DC circuit', () => {
  function circuit(lengthM: number, critical: boolean) {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm' });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 15 });
    const load = makeComponent(p, 'dc-load', 0, 0, { watts: 120, voltage: 12, hoursPerDay: 2, critical });
    p.components.push(bat, fuse, load);
    p.cables.push(
      makeCable(p, { component: bat.id, port: 'pos' }, { component: fuse.id, port: 'in' }, { lengthM: 0.1 }),
      makeCable(p, { component: fuse.id, port: 'out' }, { component: load.id, port: 'pos' }, { lengthM }),
      makeCable(p, { component: load.id, port: 'neg' }, { component: bat.id, port: 'neg' }, { lengthM }),
    );
    return { p, bat, fuse, load };
  }

  it('traces the load to the battery and sizes the cables', () => {
    const { p, load } = circuit(5, false);
    const a = analyse(p);
    const l = a.loads.find((x) => x.loadId === load.id)!;
    expect(l.currentA).toBeCloseTo(10);
    expect(l.bankId).toBeDefined();
    expect(l.protection).toHaveLength(1);
    expect(l.protection[0].rating).toBe(15);
    expect(l.vdPct).toBeLessThanOrEqual(10);
    // Fuse is 15 A so cables must carry at least 15 A: 1 mm² at 105 °C carries 21 A.
    for (const c of a.cables) expect(c.csa).toBeGreaterThanOrEqual(1);
    expect(a.checks.filter((c) => c.severity === 'error')).toHaveLength(0);
    expect(a.banks[0].dailyAh).toBeCloseTo(20);
  });

  it('upsizes for voltage drop on a long critical circuit', () => {
    const { p } = circuit(15, true);
    const a = analyse(p);
    const long = a.cables.filter((c) => c.lengthM === 15);
    expect(long.every((c) => c.csa! >= 6)).toBe(true);
    expect(a.loads[0].vdPct).toBeLessThanOrEqual(3);
  });

  it('reports a fixed cable that is too small', () => {
    const { p } = circuit(15, true);
    p.cables[1].params.csa = 1;
    p.cables[2].params.csa = 1;
    const a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('vd-'))).toBe(true);
  });

  it('flags a missing fuse', () => {
    const { p, fuse } = circuit(5, false);
    p.components = p.components.filter((c) => c.id !== fuse.id);
    p.cables = p.cables.filter((c) => c.from.component !== fuse.id && c.to.component !== fuse.id);
    const bat = p.components.find((c) => c.type === 'battery')!;
    const load = p.components.find((c) => c.type === 'dc-load')!;
    p.cables.push(makeCable(p, { component: bat.id, port: 'pos' }, { component: load.id, port: 'pos' }, { lengthM: 5 }));
    const a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('unprotected-'))).toBe(true);
    expect(a.checks.some((c) => c.id.startsWith('battery-no-fuse-'))).toBe(true);
  });
});

describe('demo project', () => {
  it('analyses without errors', () => {
    const a = analyse(demoProject());
    const errors = a.checks.filter((c) => c.severity === 'error');
    expect(errors.map((e) => e.message)).toEqual([]);
    expect(a.banks.length).toBe(2);
    expect(a.acSources.some((s) => s.type === 'shore-inlet')).toBe(true);
    // Every cable on a power network gets a size.
    for (const c of a.cables) if (!['n2k', 'any'].includes(c.kind)) expect(c.csa).toBeDefined();
    // The AC loads run through the inverter's charger from shore, and the sockets are supplied by the inverter output.
    const socket = a.loads.find((l) => l.name === 'Saloon sockets')!;
    expect(socket.viaInverter).toBeDefined();
    expect(socket.protection.some((p) => p.circuitId === 'c1')).toBe(true);
  });
});

describe('DC-DC converter', () => {
  it('prefers the battery over a converter output that is paralleled with it', () => {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'house' });
    const start = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'start' });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 15 });
    const dcdc = makeComponent(p, 'dcdc', 0, 0, { inputVoltage: 12, voltage: 12, ratedA: 30 });
    const dcdcFuse = makeComponent(p, 'fuse', 0, 0, { rating: 40 });
    const bus = makeComponent(p, 'busbar', 0, 0, { netKind: 'dc+', portCount: 4 });
    const load = makeComponent(p, 'dc-load', 0, 0, { watts: 120, voltage: 12, hoursPerDay: 2 });
    p.components.push(bat, start, fuse, dcdc, dcdcFuse, bus, load);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(bat, 'pos', fuse, 'in', 0.1);
    w(fuse, 'out', bus, 'p1');
    w(fuse, 'out', bus, 'p1');
    w(dcdc, 'pos', dcdcFuse, 'in', 0.2);
    w(dcdcFuse, 'out', bus, 'p2', 0.5);
    w(bus, 'p3', load, 'pos', 3);
    w(load, 'neg', bat, 'neg', 3);
    w(dcdc, 'neg', bat, 'neg', 1);
    w(start, 'pos', dcdc, 'inpos', 1);
    w(start, 'neg', dcdc, 'inneg', 1);
    const a = analyse(p);
    const l = a.loads.find((x) => x.loadId === load.id)!;
    expect(l.bankId).toBe('house');
    expect(l.viaConverter).toBeUndefined();
    const house = a.banks.find((b) => b.bankId === 'house')!;
    expect(house.dailyAh).toBeCloseTo(20);
    expect(house.chargeCurrentA).toBe(30);
    // The converter input is a load on the start bank.
    const startBank = a.banks.find((b) => b.bankId === 'start')!;
    expect(startBank.loads.some((x) => x.loadId === dcdc.id)).toBe(true);
  });

  it('uses the converter output as the supply for a separate voltage system', () => {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 48, capacityAh: 100, chemistry: 'lifepo4', bankId: 'house' });
    const dcdc = makeComponent(p, 'dcdc', 0, 0, { inputVoltage: 48, voltage: 12, ratedA: 30 });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 10 });
    const load = makeComponent(p, 'dc-load', 0, 0, { watts: 60, voltage: 12, hoursPerDay: 4 });
    p.components.push(bat, dcdc, fuse, load);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(bat, 'pos', dcdc, 'inpos');
    w(bat, 'neg', dcdc, 'inneg');
    w(dcdc, 'pos', fuse, 'in', 0.2);
    w(fuse, 'out', load, 'pos', 4);
    w(load, 'neg', dcdc, 'neg', 4);
    const a = analyse(p);
    const l = a.loads.find((x) => x.loadId === load.id)!;
    expect(l.viaConverter).toBe(dcdc.id);
    expect(l.currentA).toBeCloseTo(5);
    expect(a.checks.filter((c) => c.id.startsWith('voltage-mismatch'))).toHaveLength(0);
    // 240 Wh/day at 12 V through the converter lands on the 48 V bank as ~5.4 Ah.
    expect(a.banks[0].dailyAh).toBeCloseTo(240 / 0.92 / 48, 1);
  });
});

describe('common negative bus', () => {
  it('returns load current to the bank that supplies it', () => {
    const p = newProject('t', {}, 'leisure');
    const house = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 200, chemistry: 'agm', bankId: 'house' });
    const start = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 90, chemistry: 'agm', bankId: 'start' });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const negBus = makeComponent(p, 'busbar', 0, 0, { netKind: 'dc-', portCount: 4 });
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 80, voltage: 12, hoursPerDay: 1 });
    p.components.push(house, start, fuse, negBus, load);
    const w = (a: typeof house, ap: string, b: typeof house, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    w(house, 'pos', fuse, 'in', 0.1);
    w(fuse, 'out', load, 'pos', 2);
    w(load, 'neg', negBus, 'p1', 2);
    const houseNeg = w(house, 'neg', negBus, 'p2', 3); // longer path in hops? no: same hops, but order matters
    const startNeg = w(start, 'neg', negBus, 'p3', 0.5);
    const a = analyse(p);
    const hn = a.cables.find((c) => c.cableId === houseNeg.id)!;
    const sn = a.cables.find((c) => c.cableId === startNeg.id)!;
    expect(hn.loadCurrentA).toBeCloseTo(80);
    expect(sn.loadCurrentA).toBe(0);
    expect(a.loads[0].bankId).toBe('house');
  });
});

describe('parallel batteries', () => {
  it('sizes interconnects for the bank current and sums the bank capacity', () => {
    const p = newProject('t', {}, 'leisure');
    const b1 = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'house' });
    const b2 = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'house' });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 80, voltage: 12, hoursPerDay: 1 });
    p.components.push(b1, b2, fuse, load);
    const w = (a: typeof b1, ap: string, b: typeof b1, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    const posLink = w(b1, 'pos', b2, 'pos', 0.3);
    const negLink = w(b1, 'neg', b2, 'neg', 0.3);
    w(b1, 'pos', fuse, 'in', 0.1);
    w(fuse, 'out', load, 'pos', 2);
    w(load, 'neg', b1, 'neg', 2);
    const a = analyse(p);
    expect(a.banks[0].capacityAh).toBe(200);
    expect(a.cables.find((c) => c.cableId === posLink.id)!.loadCurrentA).toBeCloseTo(80);
    expect(a.cables.find((c) => c.cableId === negLink.id)!.loadCurrentA).toBeCloseTo(80);
    expect(a.checks.filter((c) => c.severity === 'error')).toHaveLength(0);
  });
});

describe('battery selector switch', () => {
  function rig(position: 'off' | '1' | '2' | 'both') {
    const p = newProject('t', {}, 'leisure');
    const b1 = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'one' });
    const b2 = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'two' });
    const f1 = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const f2 = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const sw = makeComponent(p, 'battery-selector', 0, 0, { position });
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 10, voltage: 12, hoursPerDay: 1 });
    p.components.push(b1, b2, f1, f2, sw, load);
    const w = (a: typeof b1, ap: string, b: typeof b1, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(b1, 'pos', f1, 'in', 0.1);
    w(f1, 'out', sw, 'in1');
    w(b2, 'pos', f2, 'in', 0.1);
    w(f2, 'out', sw, 'in2');
    w(sw, 'out', load, 'pos', 2);
    w(load, 'neg', b1, 'neg', 2);
    w(load, 'neg', b2, 'neg', 2);
    return { p, load, b2 };
  }
  it('supplies from bank 1 in position 1', () => {
    const { p, load } = rig('1');
    const l = analyse(p).loads.find((x) => x.loadId === load.id)!;
    expect(l.bankId).toBe('one');
  });
  it('supplies from bank 2 in position 2', () => {
    const { p, load } = rig('2');
    const l = analyse(p).loads.find((x) => x.loadId === load.id)!;
    expect(l.bankId).toBe('two');
  });
  it('isolates the load when OFF', () => {
    const { p, load } = rig('off');
    const l = analyse(p).loads.find((x) => x.loadId === load.id)!;
    expect(l.bankId).toBeUndefined();
  });
  it('warns when BOTH parallels different voltages', () => {
    const { p, b2 } = rig('both');
    b2.params.voltage = 24;
    const a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('selector-voltage'))).toBe(true);
  });
});

describe('engine starter', () => {
  it('sizes the cranking circuit on voltage drop without demanding a fuse', () => {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 90, chemistry: 'agm', bankId: 'start' });
    const sw = makeComponent(p, 'battery-switch', 0, 0, {});
    const starter = makeComponent(p, 'starter', 0, 0, { amps: 600, voltage: 12 });
    p.components.push(bat, sw, starter);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len: number) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    w(bat, 'pos', sw, 'in', 0.5);
    const feed = w(sw, 'out', starter, 'pos', 1.5);
    w(starter, 'neg', bat, 'neg', 2);
    const a = analyse(p);
    const l = a.loads.find((x) => x.loadId === starter.id)!;
    expect(l.intermittent).toBe(true);
    expect(l.vdPct).toBeLessThanOrEqual(5);
    const f = a.cables.find((c) => c.cableId === feed.id)!;
    expect(f.crankCurrentA).toBe(600);
    expect(f.csa).toBeGreaterThanOrEqual(25);
    expect(a.checks.filter((c) => c.severity === 'error')).toHaveLength(0);
    expect(a.checks.some((c) => c.id.startsWith('starter-unprotected'))).toBe(true);
    expect(a.banks[0].peakLoadA).toBe(0);
  });
});

describe('MRBF terminal fuse', () => {
  it('protects the battery with no unprotected length and satisfies the lithium AIC check', () => {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 200, chemistry: 'lifepo4', bankId: 'house', shortCircuitA: 6000 });
    const mrbf = makeComponent(p, 'terminal-fuse', 0, 0, { rating: 150, interruptA: 10000 });
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 20, voltage: 12, hoursPerDay: 1 });
    p.components.push(bat, mrbf, load);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len: number) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(bat, 'pos', mrbf, 'in', 0);
    w(mrbf, 'out', load, 'pos', 3);
    w(load, 'neg', bat, 'neg', 3);
    const a = analyse(p);
    expect(a.loads[0].protection[0].protectionType).toBe('MRBF');
    expect(a.checks.filter((c) => c.severity !== 'info').map((c) => c.message)).toEqual([]);
  });
});

describe('DC-DC isolation', () => {
  function rig(isolated: boolean, wireOutNeg: boolean) {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 48, capacityAh: 100, chemistry: 'lifepo4', bankId: 'house' });
    const dcdc = makeComponent(p, 'dcdc', 0, 0, { inputVoltage: 48, voltage: 12, ratedA: 30, isolated });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 10 });
    const load = makeComponent(p, 'dc-load', 0, 0, { watts: 60, voltage: 12, hoursPerDay: 1 });
    p.components.push(bat, dcdc, fuse, load);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(bat, 'pos', dcdc, 'inpos');
    w(bat, 'neg', dcdc, 'inneg');
    w(dcdc, 'pos', fuse, 'in', 0.2);
    w(fuse, 'out', load, 'pos', 4);
    if (wireOutNeg) w(load, 'neg', dcdc, 'neg', 4);
    else w(load, 'neg', bat, 'neg', 4);
    return { p, load };
  }
  it('flags a floating output on an isolated converter', () => {
    const { p } = rig(true, false);
    const a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('dcdc-floating-out'))).toBe(true);
  });
  it('lets a non-isolated converter return through the common negative', () => {
    const { p, load } = rig(false, false);
    const a = analyse(p);
    const l = a.loads.find((x) => x.loadId === load.id)!;
    expect(l.returnPath).toBeDefined();
    expect(a.checks.some((c) => c.id.startsWith('dcdc-floating-out'))).toBe(false);
  });
  it('warns when a non-isolated converter is the only negative link', () => {
    const { p } = rig(false, true);
    const a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('dcdc-common-neg'))).toBe(true);
  });
});

describe('Workboat Code Edition 3', () => {
  /** Twin outboards, each with its own start battery, plus a house bank. */
  function rib(opts: { link?: boolean; linkClosed?: boolean; houseSwitch?: boolean } = {}) {
    const p = newProject('rib', {}, 'workboat');
    p.vessel = { ...p.vessel, hullForm: 'rib', loaM: 10, areaCategory: 4, engineCount: 2, propulsion: 'outboard' };
    const add = (...a: Parameters<typeof makeComponent> extends [unknown, ...infer R] ? R : never) => {
      const c = makeComponent(p, ...a);
      p.components.push(c);
      return c;
    };
    const w = (a: ReturnType<typeof add>, ap: string, b: ReturnType<typeof add>, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    const neg = add('busbar', 0, 0, { netKind: 'dc-', portCount: 12 });
    const side = (name: string, n: number) => {
      const bat = add('battery', 0, 0, { name: `${name} start`, voltage: 12, capacityAh: 95, chemistry: 'agm', bankId: name });
      const sw = add('battery-switch', 0, 0, { name: `${name} isolator` });
      const m = add('starter', 0, 0, { name: `${name} outboard`, amps: 300 });
      const alt = add('alternator', 0, 0, { name: `${name} charging coil`, ratedA: 40 });
      const altFuse = add('fuse', 0, 0, { rating: 60 });
      w(bat, 'pos', sw, 'in', 0.5);
      w(sw, 'out', m, 'pos', 2);
      w(m, 'neg', neg, `p${n}`, 2);
      w(bat, 'neg', neg, `p${n + 1}`, 1);
      w(alt, 'pos', altFuse, 'in', 0.3);
      w(altFuse, 'out', sw, 'out', 0.3);
      w(alt, 'neg', neg, `p${n + 2}`, 2);
      return { bat, sw, m };
    };
    const port = side('port', 1);
    const stbd = side('stbd', 4);
    if (opts.link !== false) {
      const link = add('battery-switch', 0, 0, { name: 'Emergency parallel', closed: opts.linkClosed ?? false });
      w(port.sw, 'out', link, 'in', 1);
      w(link, 'out', stbd.sw, 'out', 1);
    }
    const house = add('battery', 0, 0, { name: 'House', voltage: 12, capacityAh: 120, chemistry: 'agm', bankId: 'house' });
    const hFuse = add('fuse', 0, 0, { rating: 40 });
    const hSw = add('battery-switch', 0, 0, { name: 'House isolator' });
    const dcdc = add('dcdc', 0, 0, { ratedA: 20, isolated: false });
    const dFuse = add('fuse', 0, 0, { rating: 30 });
    const panel = add('dc-panel', 0, 0, { circuits: [{ id: 'c1', name: 'Nav', rating: 5 }, { id: 'c2', name: 'VHF', rating: 10 }, { id: 'c3', name: 'Bilge', rating: 10 }] });
    w(house, 'pos', hFuse, 'in', 0.15);
    if (opts.houseSwitch === false) w(hFuse, 'out', panel, 'feed', 2);
    else {
      w(hFuse, 'out', hSw, 'in', 0.5);
      w(hSw, 'out', panel, 'feed', 2);
    }
    w(house, 'neg', neg, 'p7', 1);
    w(port.sw, 'out', dcdc, 'inpos', 1);
    w(dcdc, 'inneg', neg, 'p8', 1);
    w(dcdc, 'pos', dFuse, 'in', 0.3);
    w(dFuse, 'out', hFuse, 'out', 1);
    const load = (name: string, circuit: string, category: 'navigation' | 'communications' | 'bilge', n: number) => {
      const l = add('dc-load', 0, 0, { name, watts: 24, hoursPerDay: 4, category, critical: true });
      w(panel, `out_${circuit}`, l, 'pos', 4);
      w(l, 'neg', neg, `p${n}`, 4);
      return l;
    };
    load('Nav lights', 'c1', 'navigation', 9);
    load('VHF DSC', 'c2', 'communications', 10);
    load('Bilge pump', 'c3', 'bilge', 11);
    return p;
  }
  const wb3 = (p: ReturnType<typeof rib>) => analyse(p).checks.filter((c) => c.standard === 'WB3');

  it('accepts twin outboards on their own batteries with an open emergency link', () => {
    const found = wb3(rib());
    expect(found.filter((c) => c.severity !== 'info').map((c) => `${c.clause}: ${c.message}`)).toEqual([]);
  });

  it('requires a back-up battery reachable through a change-over or link (8.8.2)', () => {
    const found = wb3(rib({ link: false }));
    expect(found.filter((c) => c.id.startsWith('wb3-start-backup')).length).toBe(2);
    expect(found.find((c) => c.id.startsWith('wb3-start-backup'))!.clause).toBe('8.8.2');
  });

  it('warns when the starting batteries are paralleled as drawn (8.8.2, 8.8.1)', () => {
    const found = wb3(rib({ linkClosed: true }));
    expect(found.some((c) => c.id.startsWith('wb3-start-parallel'))).toBe(true);
    expect(found.some((c) => c.id.startsWith('wb3-start-shared'))).toBe(true);
  });

  it('requires a battery disconnect switch on each bank (9.3.1.6)', () => {
    const found = wb3(rib({ houseSwitch: false }));
    expect(found.some((c) => c.id === 'wb3-disconnect-house' && c.severity === 'error')).toBe(true);
  });

  it('flags night operation against a daylight area category', () => {
    const p = rib();
    p.vessel.nightOperation = true;
    const found = wb3(p);
    expect(found.some((c) => c.id === 'wb3-night-category')).toBe(true);
    p.vessel.areaCategory = 3;
    p.vessel.cat3Restricted = true;
    const again = wb3(p);
    expect(again.some((c) => c.id === 'wb3-night-category')).toBe(false);
    expect(again.some((c) => c.id === 'wb3-appendix1')).toBe(true);
  });

  it('is silent when the standard is not selected', () => {
    const p = rib({ link: false });
    p.rulebook.standards = ['ISO13297', 'BMEA'];
    expect(wb3(p)).toEqual([]);
  });
});

describe('remote battery isolator', () => {
  function rig(params: Record<string, unknown>) {
    const p = newProject('t', {}, 'workboat');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'house' });
    const fuse = makeComponent(p, 'fuse', 0, 0, { rating: 30 });
    const sw = makeComponent(p, 'remote-isolator', 0, 0, params);
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 10, voltage: 12, hoursPerDay: 1, category: 'navigation' });
    p.components.push(bat, fuse, sw, load);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(bat, 'pos', fuse, 'in', 0.1);
    w(fuse, 'out', sw, 'in');
    w(sw, 'out', load, 'pos', 2);
    w(load, 'neg', bat, 'neg', 2);
    return { p, sw, load };
  }
  it('passes current when closed and counts as the battery disconnect', () => {
    const { p, load } = rig({});
    const a = analyse(p);
    expect(a.loads.find((l) => l.loadId === load.id)!.bankId).toBe('house');
    expect(a.checks.some((c) => c.id === 'wb3-disconnect-house')).toBe(false);
  });
  it('isolates the load when open', () => {
    const { p, load } = rig({ closed: false });
    expect(analyse(p).loads.find((l) => l.loadId === load.id)!.bankId).toBeUndefined();
  });
  it('adds a contactor coil to the energy budget and warns without manual operation', () => {
    const { p, sw } = rig({ latching: false, holdCurrentA: 0.5, manualOverride: false });
    const a = analyse(p);
    const bank = a.banks[0];
    // 10 A for 1 h plus 0.5 A for 24 h
    expect(bank.dailyAh).toBeCloseTo(22);
    expect(bank.loads.some((l) => l.loadId === sw.id)).toBe(true);
    expect(a.checks.some((c) => c.id === `remote-manual-${sw.id}`)).toBe(true);
  });
});

describe('remote isolator control circuit', () => {
  function rig(opts: { feedFromSwitched?: boolean; fuse?: boolean } = {}) {
    const p = newProject('t', {}, 'workboat');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'house' });
    const main = makeComponent(p, 'fuse', 0, 0, { rating: 30 });
    const sw = makeComponent(p, 'remote-isolator', 0, 0, { latching: false, holdCurrentA: 0.5 });
    const ctlFuse = makeComponent(p, 'fuse', 0, 0, { rating: 3, protectionType: 'blade' });
    const helm = makeComponent(p, 'control-switch', 0, 0, { name: 'Helm switch' });
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 10, voltage: 12, hoursPerDay: 1, category: 'navigation' });
    p.components.push(bat, main, sw, ctlFuse, helm, load);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    w(bat, 'pos', main, 'in', 0.1);
    w(main, 'out', sw, 'in');
    w(sw, 'out', load, 'pos', 2);
    w(load, 'neg', bat, 'neg', 2);
    // Control feed: from the battery side (main fuse output) or, wrongly, from the switched side.
    if (opts.fuse === false) w(opts.feedFromSwitched ? sw : main, 'out', helm, 'in', 0.3);
    else {
      w(opts.feedFromSwitched ? sw : main, 'out', ctlFuse, 'in', 0.3);
      w(ctlFuse, 'out', helm, 'in', 5);
    }
    const ctrl = w(helm, 'out', sw, 'ctrl', 5);
    w(sw, 'gnd', bat, 'neg', 1);
    return { p, sw, ctrl };
  }
  it('sizes the control wire and counts the coil against the bank', () => {
    const { p, sw, ctrl } = rig();
    const a = analyse(p);
    // The bare test boat has no bilge pump or radio; those Workboat Code reminders are not about the control circuit.
    expect(a.checks.filter((c) => c.severity !== 'info' && c.standard !== 'WB3').map((c) => c.message)).toEqual([]);
    const control = a.loads.find((l) => l.loadId === sw.id)!;
    expect(control.bankId).toBe('house');
    expect(control.protection[0].rating).toBe(3);
    const r = a.cables.find((c) => c.cableId === ctrl.id)!;
    expect(r.loadCurrentA).toBeCloseTo(0.5);
    expect(r.csa).toBeGreaterThanOrEqual(1);
    // 10 A for 1 h plus the 0.5 A coil for 24 h, counted once
    expect(a.banks[0].dailyAh).toBeCloseTo(22);
  });
  it('warns when the control feed comes from the switched side', () => {
    const { p, sw } = rig({ feedFromSwitched: true });
    expect(analyse(p).checks.some((c) => c.id === `remote-control-source-${sw.id}`)).toBe(true);
  });
  it('warns when control and ground are left unwired', () => {
    const { p, sw } = rig();
    p.cables = p.cables.filter((c) => !(c.to.component === sw.id && c.to.port === 'ctrl') && !(c.from.component === sw.id && c.from.port === 'gnd'));
    expect(analyse(p).checks.some((c) => c.id === `remote-control-${sw.id}`)).toBe(true);
  });
});

describe('multi-way MRBF terminal fuse block', () => {
  it('protects each output with its own fuse straight off the battery stud', () => {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 200, chemistry: 'lifepo4', bankId: 'house', shortCircuitA: 6000 });
    const block = makeComponent(p, 'terminal-fuse-block', 0, 0, {
      circuits: [
        { id: 'c1', name: 'Windlass', rating: 150 },
        { id: 'c2', name: 'Panel', rating: 60 },
        { id: 'c3', name: 'Spare', rating: 30 },
      ],
    });
    const windlass = makeComponent(p, 'dc-load', 0, 0, { name: 'Windlass', amps: 90, voltage: 12, hoursPerDay: 0.1 });
    const panelLoad = makeComponent(p, 'dc-load', 0, 0, { name: 'Lights', amps: 5, voltage: 12, hoursPerDay: 4 });
    p.components.push(bat, block, windlass, panelLoad);
    const w = (a: typeof bat, ap: string, b: typeof bat, bp: string, len: number) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    const stud = w(bat, 'pos', block, 'in', 0);
    const big = w(block, 'out_c1', windlass, 'pos', 3);
    const small = w(block, 'out_c2', panelLoad, 'pos', 3);
    w(windlass, 'neg', bat, 'neg', 3);
    w(panelLoad, 'neg', bat, 'neg', 3);
    const a = analyse(p);
    expect(a.checks.filter((c) => c.severity !== 'info').map((c) => c.message)).toEqual([]);
    expect(a.cables.find((c) => c.cableId === stud.id)!.stud).toBe(true);
    expect(a.cables.find((c) => c.cableId === big.id)!.protectedBy!.rating).toBe(150);
    expect(a.cables.find((c) => c.cableId === small.id)!.protectedBy!.rating).toBe(60);
    expect(a.loads.find((l) => l.loadId === windlass.id)!.protection[0].protectionType).toBe('MRBF');
  });
});

describe('split charge relay', () => {
  function rig(opts: { houseFuse?: boolean; rating?: number; altOnHouse?: boolean; dualSense?: boolean } = {}) {
    const p = newProject('t', {}, 'leisure');
    const start = makeComponent(p, 'battery', 0, 0, { name: 'Start', voltage: 12, capacityAh: 90, chemistry: 'agm', bankId: 'start' });
    const house = makeComponent(p, 'battery', 0, 0, { name: 'House', voltage: 12, capacityAh: 200, chemistry: 'agm', bankId: 'house' });
    const alt = makeComponent(p, 'alternator', 0, 0, { ratedA: 80 });
    const altFuse = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const sFuse = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const hFuse = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const relay = makeComponent(p, 'split-charge-relay', 0, 0, { ratedA: opts.rating ?? 140, dualSense: opts.dualSense ?? true });
    const lFuse = makeComponent(p, 'fuse', 0, 0, { rating: 15 });
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 10, voltage: 12, hoursPerDay: 2 });
    const neg = makeComponent(p, 'busbar', 0, 0, { netKind: 'dc-', portCount: 6 });
    p.components.push(start, house, alt, altFuse, sFuse, hFuse, relay, lFuse, load, neg);
    const w = (a: typeof start, ap: string, b: typeof start, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    const chargedFirst = opts.altOnHouse ? house : start;
    w(alt, 'pos', altFuse, 'in', 0.3);
    w(altFuse, 'out', chargedFirst, 'pos', 0.15);
    w(alt, 'neg', neg, 'p1');
    w(start, 'pos', sFuse, 'in', 0.15);
    w(sFuse, 'out', relay, 'a', 1);
    let link;
    if (opts.houseFuse === false) link = w(relay, 'b', house, 'pos', 2);
    else {
      link = w(relay, 'b', hFuse, 'out', 2);
      w(hFuse, 'in', house, 'pos', 0.15);
    }
    w(relay, 'gnd', neg, 'p2');
    w(start, 'neg', neg, 'p3');
    w(house, 'neg', neg, 'p4');
    w(house, 'pos', lFuse, 'in', 0.15);
    w(lFuse, 'out', load, 'pos', 3);
    w(load, 'neg', neg, 'p5', 3);
    return { p, relay, link, load };
  }
  it('passes alternator charge to the second bank and keeps loads on their own bank', () => {
    const { p, link, load } = rig();
    const a = analyse(p);
    expect(a.checks.filter((c) => c.severity !== 'info').map((c) => c.message)).toEqual([]);
    expect(a.banks.find((b) => b.bankId === 'start')!.chargeCurrentA).toBe(80);
    expect(a.banks.find((b) => b.bankId === 'house')!.chargeCurrentA).toBe(80);
    expect(a.loads.find((l) => l.loadId === load.id)!.bankId).toBe('house');
    const r = a.cables.find((c) => c.cableId === link.id)!;
    expect(r.chargeCurrentA).toBe(80);
    expect(r.loadCurrentA).toBe(0);
    // Sized to carry the 100 A fuse that protects it.
    expect(r.ampacityA!).toBeGreaterThanOrEqual(100);
  });
  it('limits the passed charge to the relay rating and warns', () => {
    const { p, relay } = rig({ rating: 60 });
    const a = analyse(p);
    expect(a.banks.find((b) => b.bankId === 'house')!.chargeCurrentA).toBe(60);
    expect(a.checks.some((c) => c.id.startsWith(`relay-rating-${relay.id}`))).toBe(true);
  });
  it('wants a fuse at both battery ends of the link', () => {
    const { p, relay } = rig({ houseFuse: false });
    expect(analyse(p).checks.some((c) => c.id === `relay-fuse-b-${relay.id}`)).toBe(true);
  });
  it('does not back-charge through a single-sensing relay', () => {
    const { p } = rig({ altOnHouse: true, dualSense: false });
    const a = analyse(p);
    expect(a.banks.find((b) => b.bankId === 'house')!.chargeCurrentA).toBe(80);
    expect(a.banks.find((b) => b.bankId === 'start')!.chargeCurrentA).toBe(0);
  });
});

describe('1-2-OFF battery selector', () => {
  function rig(position: 'off' | '1' | '2') {
    const p = newProject('t', {}, 'workboat');
    p.vessel.engineCount = 1;
    const b1 = makeComponent(p, 'battery', 0, 0, { name: 'One', voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'one' });
    const b2 = makeComponent(p, 'battery', 0, 0, { name: 'Two', voltage: 12, capacityAh: 100, chemistry: 'agm', bankId: 'two' });
    const sw = makeComponent(p, 'battery-selector-12', 0, 0, { position });
    const m = makeComponent(p, 'starter', 0, 0, { amps: 300 });
    const alt = makeComponent(p, 'alternator', 0, 0, { ratedA: 40 });
    const altFuse = makeComponent(p, 'fuse', 0, 0, { rating: 60 });
    p.components.push(b1, b2, sw, m, alt, altFuse);
    const w = (a: typeof b1, ap: string, b: typeof b1, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(b1, 'pos', sw, 'in1', 0.5);
    w(b2, 'pos', sw, 'in2', 0.5);
    w(sw, 'out', m, 'pos', 2);
    w(m, 'neg', b1, 'neg', 2);
    w(b1, 'neg', b2, 'neg', 0.5);
    w(alt, 'pos', altFuse, 'in', 0.3);
    w(altFuse, 'out', sw, 'out', 0.3);
    w(alt, 'neg', b1, 'neg', 2);
    return { p, m };
  }
  it('connects only the selected bank', () => {
    expect(analyse(rig('1').p).loads[0].bankId).toBe('one');
    expect(analyse(rig('2').p).loads[0].bankId).toBe('two');
    expect(analyse(rig('off').p).loads[0].bankId).toBeUndefined();
  });
  it('serves as the change-over switch for the back-up starting battery without paralleling', () => {
    const found = analyse(rig('1').p).checks.filter((c) => c.standard === 'WB3');
    expect(found.some((c) => c.id.startsWith('wb3-start-backup'))).toBe(false);
    expect(found.some((c) => c.id.startsWith('wb3-start-parallel'))).toBe(false);
  });
});

describe('Blue Sea ST CLB circuit breaker blocks', () => {
  type C = ReturnType<typeof makeComponent>;
  function bench(model: string, positions: number) {
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 0, 0, { voltage: 12, capacityAh: 200, chemistry: 'agm', bankId: 'house' });
    const main = makeComponent(p, 'fuse', 0, 0, { rating: 100 });
    const sw = makeComponent(p, 'battery-switch', 0, 0, {});
    const bus = makeComponent(p, 'busbar', 0, 0, { netKind: 'dc+', portCount: 12 });
    const blk = makeComponent(p, 'clb-block', 0, 0, { model, circuits: Array.from({ length: positions }, (_, i) => ({ id: `c${i + 1}`, name: `Circuit ${i + 1}`, rating: 15 })) });
    p.components.push(bat, main, sw, bus, blk);
    const w = (a: C, ap: string, b: C, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    w(bat, 'pos', main, 'in', 0.1);
    w(main, 'out', sw, 'in', 0.3);
    w(sw, 'out', bus, 'p1', 0.5);
    const load = (circuit: string, amps: number, neg?: [C, string]) => {
      const l = makeComponent(p, 'dc-load', 0, 0, { name: `Load ${circuit}`, amps, voltage: 12, hoursPerDay: 1 });
      p.components.push(l);
      w(blk, `out_${circuit}`, l, 'pos', 2);
      if (neg) w(l, 'neg', neg[0], neg[1], 2);
      else w(l, 'neg', bat, 'neg', 2);
      return l;
    };
    return { p, bat, bus, blk, w, load };
  }
  const problems = (p: ReturnType<typeof newProject>) => analyse(p).checks.filter((c) => c.severity !== 'info').map((c) => c.message);

  it('5050: each circuit needs its own input unless inputs are linked', () => {
    const { p, bus, blk, w, load } = bench('5050', 6);
    w(bus, 'p2', blk, 'in_c1', 1);
    const l1 = load('c1', 5);
    const l2 = load('c2', 5);
    let a = analyse(p);
    expect(a.loads.find((l) => l.loadId === l1.id)!.bankId).toBe('house');
    expect(a.loads.find((l) => l.loadId === l1.id)!.protection[0].rating).toBe(15);
    // Position 2 has no supply of its own.
    expect(a.loads.find((l) => l.loadId === l2.id)!.bankId).toBeUndefined();
    expect(a.checks.some((c) => c.id.startsWith('clb-unfed-c2'))).toBe(true);
    // Fit a jumper between inputs 1 and 2.
    blk.params.circuits![0].linkNext = true;
    a = analyse(p);
    expect(a.loads.find((l) => l.loadId === l2.id)!.bankId).toBe('house');
    expect(a.loads.find((l) => l.loadId === l2.id)!.protection[0].circuitId).toBe('c2');
    expect(problems(p)).toEqual([]);
  });

  it('5051: a jumped group is limited to 40 A and should have one supply', () => {
    const { p, bus, blk, w, load } = bench('5051', 12);
    for (const i of [0, 1]) blk.params.circuits![i].linkNext = true; // 1+2+3
    for (const c of blk.params.circuits!) c.rating = 20;
    w(bus, 'p2', blk, 'in_c1', 1);
    load('c1', 15);
    load('c2', 15);
    load('c3', 15);
    let a = analyse(p);
    const group = a.checks.find((c) => c.id.startsWith('clb-group-c1'))!;
    expect(group.severity).toBe('error');
    expect(group.message).toContain('45.0 A');
    // The shared feed carries all three circuits.
    const feed = a.cables.find((c) => c.toPort === 'in_c1')!;
    expect(feed.loadCurrentA).toBeCloseTo(45);
    w(bus, 'p3', blk, 'in_c3', 1);
    a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('clb-double-fed-c1'))).toBe(true);
  });

  it('5052: common feed, negative bus and the 100 A block limit', () => {
    const { p, bat, bus, blk, w, load } = bench('5052', 6);
    w(bus, 'p2', blk, 'feed', 1);
    w(blk, 'negfeed', bat, 'neg', 2);
    const l1 = load('c1', 10, [blk, 'neg_c1']);
    load('c2', 10, [blk, 'neg_c2']);
    let a = analyse(p);
    expect(problems(p)).toEqual([]);
    const c1 = a.loads.find((l) => l.loadId === l1.id)!;
    expect(c1.bankId).toBe('house');
    expect(c1.returnPath).toBeDefined();
    // The negative bus stud carries both returns.
    expect(a.cables.find((c) => c.fromPort === 'negfeed')!.loadCurrentA).toBeCloseTo(20);
    for (const c of blk.params.circuits!) c.rating = 30;
    for (const id of ['c3', 'c4', 'c5']) load(id, 28, [blk, `neg_${id}`]);
    a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('clb-block-'))).toBe(true);
  });

  it('5054 has twelve positions; all four reject breakers over 32 A and systems over 32 V', () => {
    const { p, bat, bus, blk, w, load } = bench('5054', 12);
    expect(portsOf(blk).filter((x) => x.id.startsWith('out_'))).toHaveLength(12);
    expect(portsOf(blk).filter((x) => x.id.startsWith('neg_'))).toHaveLength(12);
    w(bus, 'p2', blk, 'feed', 1);
    w(blk, 'negfeed', bat, 'neg', 2);
    blk.params.circuits![0].rating = 40;
    const l = load('c1', 5, [blk, 'neg_c1']);
    let a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('clb-rating-c1'))).toBe(true);
    bat.params.voltage = 48;
    l.params.voltage = 48;
    a = analyse(p);
    expect(a.checks.some((c) => c.id.startsWith('clb-voltage-'))).toBe(true);
  });
});

describe('twin start batteries with a commoned negative', () => {
  type C = ReturnType<typeof makeComponent>;
  /** The reported drawing: each engine cranks from its own battery; the negatives are linked; an open switch can parallel the positives. */
  function twin(sameBankId: boolean) {
    const p = newProject('t', {}, 'leisure');
    const add = (type: Parameters<typeof makeComponent>[1], params: Parameters<typeof makeComponent>[4]) => {
      const c = makeComponent(p, type, 0, 0, params);
      p.components.push(c);
      return c;
    };
    const w = (a: C, ap: string, b: C, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    const b1 = add('battery', { name: 'Port starter bank', voltage: 12, capacityAh: 75, chemistry: 'agm', ...(sameBankId ? { bankId: 'house' } : {}) });
    const b2 = add('battery', { name: 'Stbd starter bank', voltage: 12, capacityAh: 75, chemistry: 'agm', ...(sameBankId ? { bankId: 'house' } : {}) });
    const m1 = add('starter', { name: 'Port starter', amps: 975 });
    const m2 = add('starter', { name: 'Stbd starter', amps: 975 });
    const s1 = add('battery-switch', {});
    const s2 = add('battery-switch', {});
    const link = add('battery-switch', { name: 'Emergency parallel', closed: false });
    w(b1, 'pos', s1, 'in');
    w(s1, 'out', m1, 'pos');
    w(m1, 'neg', b1, 'neg');
    w(b2, 'pos', s2, 'in');
    w(s2, 'out', m2, 'pos');
    w(m2, 'neg', b2, 'neg');
    w(b1, 'pos', link, 'in');
    w(link, 'out', b2, 'pos');
    const negLink = w(b1, 'neg', b2, 'neg');
    return { p, negLink };
  }

  it('gives new batteries their own bank, so the negative link carries nothing continuous', () => {
    const { p, negLink } = twin(false);
    const a = analyse(p);
    expect(a.banks).toHaveLength(2);
    const r = a.cables.find((c) => c.cableId === negLink.id)!;
    expect(r.loadCurrentA).toBe(0);
    expect(a.checks.filter((c) => c.severity === 'error').map((c) => c.message)).toEqual([]);
  });

  it('does not treat cranking as a continuous load on a link, even when the batteries share a bank id', () => {
    const { p, negLink } = twin(true);
    const a = analyse(p);
    const r = a.cables.find((c) => c.cableId === negLink.id)!;
    // One engine is cranked at a time, and cranking is momentary: no continuous load, no overload error.
    expect(r.loadCurrentA).toBe(0);
    expect(r.crankCurrentA).toBe(975);
    expect(a.checks.some((c) => c.id.startsWith('cable-overload'))).toBe(false);
    // The link is as heavy as the cranking cables on the terminals it joins.
    const crankCable = a.cables.find((c) => c.fromPort === 'neg' && c.toPort === 'neg' && c.cableId !== negLink.id)!;
    expect(r.csa).toBe(crankCable.csa);
    // And the shared bank id is pointed out.
    expect(a.checks.some((c) => c.id === 'bank-not-parallel-house')).toBe(true);
  });
});

describe('pulse operated remote isolator (Blue Sea ML-RBS wiring)', () => {
  type C = ReturnType<typeof makeComponent>;
  function rig(opts: { closed?: boolean; supplyFuse?: number | false; switchFuse?: number | false; momentary?: boolean; noSwitch?: boolean; fromSwitched?: boolean } = {}) {
    const p = newProject('t', {}, 'leisure');
    const add = (type: Parameters<typeof makeComponent>[1], params: Record<string, unknown> = {}) => {
      const c = makeComponent(p, type, 0, 0, params);
      p.components.push(c);
      return c;
    };
    const w = (a: C, ap: string, b: C, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    const bat = add('battery', { voltage: 12, capacityAh: 100, chemistry: 'agm' });
    const main = add('fuse', { rating: 30 });
    const iso = add('remote-isolator', { closed: opts.closed ?? true });
    const load = add('dc-load', { amps: 10, voltage: 12, hoursPerDay: 1 });
    const helm = add('control-switch', { name: 'Helm switch', switchAction: opts.momentary === false ? 'changeover' : 'centre-off' });
    w(bat, 'pos', main, 'in', 0.1);
    w(main, 'out', iso, 'in');
    w(iso, 'out', load, 'pos', 2);
    w(load, 'neg', bat, 'neg', 2);
    // Where the control supplies are taken from: the battery, or (wrongly) the switched stud.
    const tap: [C, string] = opts.fromSwitched ? [iso, 'out'] : [bat, 'pos'];
    let supply: ReturnType<typeof w>;
    if (opts.supplyFuse === false) supply = w(tap[0], tap[1], iso, 'pwr', 3);
    else {
      const f = add('fuse', { rating: opts.supplyFuse ?? 10, protectionType: 'blade' });
      w(tap[0], tap[1], f, 'in', 0.15);
      supply = w(f, 'out', iso, 'pwr', 3);
    }
    let feed: [C, string] = tap;
    if (opts.switchFuse !== false) {
      const f = add('fuse', { rating: opts.switchFuse ?? 2, protectionType: 'blade' });
      w(tap[0], tap[1], f, 'in', 0.15);
      feed = [f, 'out'];
    }
    let openWire: ReturnType<typeof w>;
    let closeWire: ReturnType<typeof w>;
    if (opts.noSwitch) {
      openWire = w(helm, 'out', iso, 'open', 5);
      w(feed[0], feed[1], helm, 'in', 5);
      closeWire = w(feed[0], feed[1], iso, 'close', 5);
    } else {
      w(feed[0], feed[1], helm, 'in', 5);
      openWire = w(helm, 'out', iso, 'open', 5);
      closeWire = w(helm, 'nc', iso, 'close', 5);
    }
    w(iso, 'gnd', bat, 'neg', 1);
    const a = analyse(p);
    const remote = a.checks.filter((c) => c.id.startsWith('remote-')).map((c) => c.id.replace(`-${iso.id}`, ''));
    return { p, a, iso, helm, load, supply, openWire, closeWire, remote };
  }

  it('has a 24 hour supply, OPEN, CLOSE, LED and ground terminals and no switch supply output', () => {
    const { iso } = rig();
    expect(portsOf(iso).map((x) => x.id)).toEqual(['in', 'out', 'pwr', 'open', 'close', 'led', 'gnd']);
    const contactor = makeComponent(newProject('t', {}, 'leisure'), 'remote-isolator', 0, 0, { latching: false });
    expect(portsOf(contactor).map((x) => x.id)).toEqual(['in', 'out', 'ctrl', 'gnd']);
  });

  it('accepts the maker\'s wiring: two external fuses and a momentary centre-off switch', () => {
    for (const closed of [true, false]) {
      const { a, iso, load, supply, openWire, closeWire, remote } = rig({ closed });
      expect(remote).toEqual([]);
      expect(a.checks.filter((c) => c.severity === 'error').map((c) => c.message)).toEqual(closed ? [] : [expect.stringContaining('no path to a battery')]);
      expect(a.checks.some((c) => c.id.startsWith('unprotected-'))).toBe(false);
      // Each control wire is protected by its own external fuse and sized to it, whatever the switch position.
      expect(a.cables.find((c) => c.cableId === supply.id)!.protectedBy!.rating).toBe(10);
      for (const wire of [openWire, closeWire]) {
        const r = a.cables.find((c) => c.cableId === wire.id)!;
        expect(r.protectedBy!.rating).toBe(2);
        expect(r.provisional).toBeUndefined();
        expect(r.ampacityA!).toBeGreaterThanOrEqual(2);
      }
      // The isolator's supply is live with the contacts open or closed.
      expect(a.loads.find((l) => l.loadId === iso.id)!.bankId).toBeDefined();
      expect(Boolean(a.loads.find((l) => l.loadId === load.id)!.bankId)).toBe(closed);
    }
  });

  it('has no fuse inside: unfused control supplies are reported', () => {
    const { a, remote, iso } = rig({ supplyFuse: false, switchFuse: false });
    expect(remote).toEqual(expect.arrayContaining(['remote-supply-fuse', 'remote-signal-open', 'remote-signal-close']));
    expect(a.checks.find((c) => c.id === `remote-supply-fuse-${iso.id}`)!.message).toContain('has no fuse');
  });

  it('holds the fuses to the maker\'s minimum ratings', () => {
    expect(rig({ supplyFuse: 5 }).remote).toEqual(['remote-supply-fuse']);
    expect(rig({ switchFuse: 1 }).remote).toEqual(['remote-signal-open', 'remote-signal-close']);
    expect(rig({ supplyFuse: 15, switchFuse: 3 }).remote).toEqual([]);
  });

  it('asks for a momentary switch, and rejects an input that is live all the time', () => {
    expect(rig({ momentary: false }).remote).toEqual(['remote-switch-type']);
    const direct = rig({ noSwitch: true });
    expect(direct.remote).toContain('remote-signal-close');
    expect(direct.a.checks.find((c) => c.id === `remote-signal-close-${direct.iso.id}`)!.message).toContain('no switch in the way');
  });

  it('warns when the control supplies come from the switched side', () => {
    expect(rig({ fromSwitched: true }).remote).toContain('remote-control-source');
  });

  it('lists what is not connected yet', () => {
    const { p, iso } = rig();
    p.cables = p.cables.filter((c) => !(c.to.component === iso.id && ['open', 'pwr'].includes(c.to.port)));
    const msg = analyse(p).checks.find((c) => c.id === `remote-control-${iso.id}`)!.message;
    expect(msg).toContain('the +24H supply, the OPEN input are not connected');
    expect(msg).toContain('Neither fuse is inside the isolator');
  });

  it('lights an indicator from the LED output only while closed', () => {
    for (const closed of [true, false]) {
      const { p, iso } = rig({ closed });
      const bat = p.components.find((c) => c.type === 'battery')!;
      const lamp = makeComponent(p, 'dc-load', 0, 0, { name: 'Closed lamp', amps: 0.02, voltage: 12, hoursPerDay: 0 });
      const f = makeComponent(p, 'fuse', 0, 0, { rating: 2 });
      p.components.push(lamp, f);
      p.cables.push(
        makeCable(p, { component: bat.id, port: 'pos' }, { component: f.id, port: 'in' }, { lengthM: 0.1 }),
        makeCable(p, { component: f.id, port: 'out' }, { component: lamp.id, port: 'pos' }),
        makeCable(p, { component: lamp.id, port: 'neg' }, { component: iso.id, port: 'led' }),
      );
      expect(analyse(p).checks.some((c) => c.id === `no-return-${lamp.id}`)).toBe(!closed);
    }
  });
});

describe('drawings saved with the old remote isolator terminals', () => {
  it('moves the SW+ wire to +24H and the CTRL wire to CLOSE', async () => {
    const { migrateProject } = await import('../model/project');
    const p = newProject('t', {}, 'leisure');
    const iso = makeComponent(p, 'remote-isolator', 0, 0, { controlFuseA: 3 });
    const helm = makeComponent(p, 'control-switch', 0, 0, {});
    p.components.push(iso, helm);
    p.cables.push(
      makeCable(p, { component: iso.id, port: 'sw' }, { component: helm.id, port: 'in' }),
      makeCable(p, { component: helm.id, port: 'out' }, { component: iso.id, port: 'ctrl' }),
    );
    migrateProject(p);
    expect(p.cables.map((c) => [c.from.port, c.to.port])).toEqual([['pwr', 'in'], ['out', 'close']]);
    expect(iso.params.controlFuseA).toBeUndefined();
    // Every cable still lands on a terminal that exists, and the analysis says what is left to do.
    const ids = new Set(portsOf(iso).map((x) => x.id));
    expect(p.cables.every((c) => (c.from.component !== iso.id || ids.has(c.from.port)) && (c.to.component !== iso.id || ids.has(c.to.port)))).toBe(true);
    const a = analyse(p);
    expect(a.checks.find((c) => c.id === `remote-control-${iso.id}`)!.message).toContain('the OPEN input, the ground are not connected');
  });

  it('drops wires from terminals that disappear when the isolator type is changed', async () => {
    (globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem: () => undefined };
    (globalThis as { window?: unknown }).window ??= { setTimeout: () => 0, clearTimeout: () => undefined };
    const { useProject } = await import('../store/project');
    const p = newProject('t', {}, 'leisure');
    const iso = makeComponent(p, 'remote-isolator', 0, 0, {});
    const bat = makeComponent(p, 'battery', 0, 0, {});
    p.components.push(iso, bat);
    p.cables.push(
      makeCable(p, { component: bat.id, port: 'pos' }, { component: iso.id, port: 'pwr' }),
      makeCable(p, { component: bat.id, port: 'pos' }, { component: iso.id, port: 'in' }),
      makeCable(p, { component: iso.id, port: 'gnd' }, { component: bat.id, port: 'neg' }),
    );
    useProject.getState().loadProject(p);
    useProject.getState().updateComponent(iso.id, { latching: false });
    expect(useProject.getState().project.cables.map((c) => [c.from.port, c.to.port])).toEqual([['pos', 'in'], ['gnd', 'neg']]);
  });
});

describe('circuits that are not complete yet', () => {
  type C = ReturnType<typeof makeComponent>;
  /**
   * The reported drawing: a switch feeds a terminal block that fans out to two nav lights, one of
   * them entered as 100 A on a 10 m run. The negatives return to the battery, but the feed to the
   * switch does not reach a battery yet.
   */
  function navLights(completeSupply: boolean) {
    const p = newProject('t', {}, 'leisure');
    const add = (type: Parameters<typeof makeComponent>[1], params: Parameters<typeof makeComponent>[4] = {}) => {
      const c = makeComponent(p, type, 0, 0, params);
      p.components.push(c);
      return c;
    };
    const w = (a: C, ap: string, b: C, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    const bat = add('battery', { voltage: 12, capacityAh: 200, chemistry: 'agm' });
    const fuse = add('fuse', { rating: 125 });
    const sw = add('control-switch', { name: 'Nav lights' });
    const tb = add('terminal-block', { name: 'Nav lights', portCount: 4 });
    const port = add('dc-load', { name: 'Port nav light', watts: 1, voltage: 12, critical: true, category: 'navigation' });
    const stbd = add('dc-load', { name: 'Stbd nav light', amps: 100, voltage: 12, critical: true, category: 'navigation' });
    const feed = w(fuse, 'out', sw, 'in', 1);
    const toBlock = w(sw, 'out', tb, 'p2', 1);
    w(tb, 'p3', port, 'pos', 6);
    const toStbd = w(tb, 'p1', stbd, 'pos', 10);
    w(port, 'neg', bat, 'neg', 6);
    const stbdNeg = w(stbd, 'neg', bat, 'neg', 10);
    if (completeSupply) w(bat, 'pos', fuse, 'in', 0.1);
    return { p, feed, toBlock, toStbd, stbdNeg, stbd };
  }

  it('carries the load current along the drawn part instead of sizing it at zero amps', () => {
    const { p, feed, toBlock, toStbd, stbdNeg } = navLights(false);
    const a = analyse(p);
    const cable = (id: string) => a.cables.find((c) => c.cableId === id)!;
    // The cable to the 100 A load carries 100 A, and so does everything on the only way back from it.
    expect(cable(toStbd.id).loadCurrentA).toBeCloseTo(100);
    expect(cable(toBlock.id).loadCurrentA).toBeCloseTo(100 + 1 / 12);
    expect(cable(feed.id).loadCurrentA).toBeCloseTo(100 + 1 / 12);
    // Nothing on it is left at the minimum size: positive and negative can both carry the load.
    expect(cable(toStbd.id).csa!).toBeGreaterThanOrEqual(25);
    expect(cable(toStbd.id).ampacityA!).toBeGreaterThanOrEqual(100);
    expect(cable(stbdNeg.id).ampacityA!).toBeGreaterThanOrEqual(100);
    expect(cable(toBlock.id).ampacityA!).toBeGreaterThanOrEqual(100);
    // The drawn fuse is found on the partial circuit and protects those cables.
    expect(cable(toStbd.id).protectedBy!.rating).toBe(125);
  });

  it('says the size is provisional, on the cable and in the findings', () => {
    const { p, toStbd, stbdNeg, stbd } = navLights(false);
    const a = analyse(p);
    const r = a.cables.find((c) => c.cableId === toStbd.id)!;
    expect(r.provisional).toContain('Stbd nav light');
    expect(r.provisional).toContain('not complete');
    expect(r.issues.join(' ')).toContain('Provisional');
    // The complete negative return is not provisional.
    expect(a.cables.find((c) => c.cableId === stbdNeg.id)!.provisional).toBeUndefined();
    const finding = a.checks.find((c) => c.id === `no-supply-${stbd.id}`)!;
    expect(finding.cableIds).toContain(toStbd.id);
    expect(finding.message).toContain('provisionally');
    expect(a.loads.find((l) => l.loadId === stbd.id)!.incomplete).toBe(true);
  });

  it('gives a final, larger size once the circuit is complete and voltage drop applies in full', () => {
    const before = analyse(navLights(false).p);
    const { p, toStbd, stbd } = navLights(true);
    const a = analyse(p);
    const r = a.cables.find((c) => c.cableId === toStbd.id)!;
    expect(r.provisional).toBeUndefined();
    expect(a.loads.find((l) => l.loadId === stbd.id)!.incomplete).toBeUndefined();
    // 100 A over 10 m each way at 3 % on 12 V needs far more copper than current rating alone.
    expect(r.csa!).toBeGreaterThanOrEqual(95);
    expect(r.csa!).toBeGreaterThanOrEqual(before.cables.find((c) => c.tag === r.tag)!.csa!);
  });

  it('stops at a real fork rather than guessing which way the supply will come', () => {
    const p = newProject('t', {}, 'leisure');
    const load = makeComponent(p, 'dc-load', 0, 0, { amps: 20, voltage: 12 });
    const bus = makeComponent(p, 'busbar', 0, 0, { netKind: 'dc+', portCount: 4 });
    const f1 = makeComponent(p, 'fuse', 0, 0, { rating: 30 });
    const f2 = makeComponent(p, 'fuse', 0, 0, { rating: 30 });
    p.components.push(load, bus, f1, f2);
    const w = (a: C, ap: string, b: C, bp: string) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: 1 });
      p.cables.push(c);
      return c;
    };
    const first = w(load, 'pos', bus, 'p1');
    const left = w(bus, 'p2', f1, 'out');
    const right = w(bus, 'p3', f2, 'out');
    const a = analyse(p);
    const cable = (id: string) => a.cables.find((c) => c.cableId === id)!;
    expect(cable(first.id).loadCurrentA).toBe(20);
    expect(cable(left.id).loadCurrentA).toBe(0);
    expect(cable(right.id).loadCurrentA).toBe(0);
    // Both branches are still flagged, so neither reads as a finished size.
    expect(cable(left.id).provisional).toBeDefined();
    expect(cable(right.id).provisional).toBeDefined();
  });
});

describe('explaining a missing supply path', () => {
  type C = ReturnType<typeof makeComponent>;
  /** Battery, stud MRBF, selector, 5051 block with inputs 1 to 3 linked, load on position 3. */
  function rig(fault: 'none' | 'no stud' | 'selector off' | 'wrong position' | 'unlinked') {
    const p = newProject('t', {}, 'leisure');
    const add = (type: Parameters<typeof makeComponent>[1], x: number, y: number, params: Parameters<typeof makeComponent>[4] = {}) => {
      const c = makeComponent(p, type, x, y, params);
      p.components.push(c);
      return c;
    };
    const w = (a: C, ap: string, b: C, bp: string, len = 1) => p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len }));
    const bat = add('battery', 100, 400, { name: 'House 1', voltage: 12, capacityAh: 75, chemistry: 'agm' });
    const fuse = add('terminal-fuse', 0, 0, { rating: 150 });
    Object.assign(fuse, studPosition(bat, fuse)); // drawn sitting on the battery terminal
    const sel = add('battery-selector-12', 100, 150, { name: 'Selector', position: fault === 'selector off' ? 'off' : fault === 'wrong position' ? '2' : '1' });
    const circuits = Array.from({ length: 12 }, (_, i) => ({ id: `c${i + 1}`, name: `Circuit ${i + 1}`, rating: 15, linkNext: fault !== 'unlinked' && i < 2 }));
    const blk = add('clb-block', 400, 100, { model: '5051', name: 'Breaker block', circuits });
    const load = add('dc-load', 700, 100, { name: 'VHF 2', amps: 6, voltage: 12 });
    if (fault !== 'no stud') w(bat, 'pos', fuse, 'in', 0);
    w(fuse, 'out', sel, 'in1');
    w(sel, 'out', blk, 'in_c1');
    w(blk, 'out_c3', load, 'pos');
    w(load, 'neg', bat, 'neg');
    const a = analyse(p);
    return { a, error: a.checks.find((c) => c.id === `no-supply-${load.id}`)?.message, fuse, bat };
  }

  it('has nothing to explain when the path is complete', () => {
    expect(rig('none').error).toBeUndefined();
  });

  it('names a stud fuse that is drawn on the battery but not joined to it', () => {
    const { a, error, fuse, bat } = rig('no stud');
    expect(error).toContain('Traced through');
    expect(error).toContain('is not joined to a battery terminal');
    // And the two terminals lying on top of each other are pointed out in their own right.
    const touching = a.checks.find((c) => c.id.startsWith('touching-'))!;
    expect(touching.componentIds.sort()).toEqual([fuse.id, bat.id].sort());
  });

  it('names a selector that is OFF or on the other input', () => {
    expect(rig('selector off').error).toContain('Selector is set to OFF');
    expect(rig('wrong position').error).toContain('is in position 2, so its input 1 is not connected through');
  });

  it('names a breaker block input with no supply and no link', () => {
    expect(rig('unlinked').error).toContain('input terminal 3 has no supply connected, and it is not linked to a neighbouring input');
  });
});

describe('a stud fuse dropped on a battery terminal', () => {
  it('snaps on and is joined to the terminal', async () => {
    (globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem: () => undefined };
    (globalThis as { window?: unknown }).window ??= { setTimeout: () => 0, clearTimeout: () => undefined };
    const { useProject } = await import('../store/project');
    const p = newProject('t', {}, 'leisure');
    const bat = makeComponent(p, 'battery', 200, 300, { voltage: 12, capacityAh: 100, chemistry: 'agm' });
    const fuse = makeComponent(p, 'terminal-fuse', 0, 0, {});
    p.components.push(bat, fuse);
    useProject.getState().loadProject(p);
    const target = studPosition(bat, fuse);
    useProject.getState().moveComponents([{ id: fuse.id, x: target.x + 9, y: target.y - 7 }]); // dropped nearly, not exactly, on the terminal
    const after = useProject.getState().project;
    const moved = after.components.find((c) => c.id === fuse.id)!;
    expect({ x: moved.x, y: moved.y }).toEqual(target);
    expect(after.cables).toHaveLength(1);
    expect(after.cables[0].params.lengthM).toBe(0);
    expect(analyse(after).cables[0].stud).toBe(true);
    // Dropped well away from a battery, nothing is joined.
    useProject.getState().loadProject(p);
    useProject.getState().moveComponents([{ id: fuse.id, x: 600, y: 40 }]);
    expect(useProject.getState().project.cables).toHaveLength(0);
  });
});

describe('sizing for every switch position', () => {
  type C = ReturnType<typeof makeComponent>;
  const mk = () => {
    const p = newProject('t', {}, 'leisure');
    const add = (type: Parameters<typeof makeComponent>[1], params: Parameters<typeof makeComponent>[4] = {}) => {
      const c = makeComponent(p, type, 0, 0, params);
      p.components.push(c);
      return c;
    };
    const w = (a: C, ap: string, b: C, bp: string, len = 1) => {
      const c = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: len });
      p.cables.push(c);
      return c;
    };
    return { p, add, w };
  };

  /** The reported drawing: two house batteries, each fused, feeding inputs 1 and 2 of a selector whose COM feeds the loads. */
  function selector(position: '1' | '2') {
    const { p, add, w } = mk();
    const b1 = add('battery', { name: 'House 1', voltage: 12, capacityAh: 75, chemistry: 'agm' });
    const b2 = add('battery', { name: 'House 2', voltage: 12, capacityAh: 75, chemistry: 'agm' });
    const f1 = add('fuse', { rating: 150 });
    const f2 = add('fuse', { rating: 150 });
    const sel = add('battery-selector-12', { name: 'House selector', position });
    const load = add('dc-load', { name: 'Loads', amps: 60, voltage: 12, hoursPerDay: 1 });
    w(b1, 'pos', f1, 'in', 0.1);
    w(b2, 'pos', f2, 'in', 0.1);
    const in1 = w(f1, 'out', sel, 'in1', 1);
    const in2 = w(f2, 'out', sel, 'in2', 4);
    w(sel, 'out', load, 'pos', 1);
    w(load, 'neg', b1, 'neg', 1);
    w(b1, 'neg', b2, 'neg', 1);
    return { p, in1, in2 };
  }

  it('sizes the cable on the unselected input for the load it carries when selected', () => {
    for (const position of ['1', '2'] as const) {
      const { p, in1, in2 } = selector(position);
      const a = analyse(p);
      const r1 = a.cables.find((c) => c.cableId === in1.id)!;
      const r2 = a.cables.find((c) => c.cableId === in2.id)!;
      // Both carry 60 A behind a 150 A fuse whichever way the switch is drawn.
      for (const r of [r1, r2]) {
        expect(r.ampacityA!).toBeGreaterThanOrEqual(150);
        expect(Math.max(r.requiredA, r.worst?.requiredA ?? 0)).toBe(150);
      }
      // The sizes do not depend on which position is drawn.
      const other = analyse(selector(position === '1' ? '2' : '1').p);
      expect(r1.csa).toBe(other.cables.find((c) => c.tag === r1.tag)!.csa);
      expect(r2.csa).toBe(other.cables.find((c) => c.tag === r2.tag)!.csa);
      // The idle one says which position governs it.
      const idle = position === '1' ? r2 : r1;
      expect(idle.loadCurrentA).toBe(0);
      expect(idle.worst!.label).toContain(`in position ${position === '1' ? '2' : '1'}`);
      expect(idle.worst!.loadCurrentA).toBe(60);
    }
  });

  it('reports a fixed-size cable that is too small in the other position', () => {
    const { p, in2 } = selector('1');
    in2.params.csa = 1.5;
    const a = analyse(p);
    const finding = a.checks.find((c) => c.id.startsWith('cable-overload-') && c.cableIds.includes(in2.id))!;
    expect(finding.severity).toBe('error');
    expect(finding.message).toContain('With S1 House selector in position 2');
  });

  it('sizes an emergency parallel link for cranking from the other battery', () => {
    const { p, add, w } = mk();
    const b1 = add('battery', { name: 'Port start', voltage: 12, capacityAh: 75, chemistry: 'agm' });
    const b2 = add('battery', { name: 'Stbd start', voltage: 12, capacityAh: 75, chemistry: 'agm' });
    const s1 = add('battery-switch', { name: 'Port isolator' });
    const s2 = add('battery-switch', { name: 'Stbd isolator' });
    const link = add('battery-switch', { name: 'Emergency parallel', closed: false });
    const m1 = add('starter', { name: 'Port starter', amps: 600 });
    const m2 = add('starter', { name: 'Stbd starter', amps: 600 });
    w(b1, 'pos', s1, 'in', 0.5);
    w(s1, 'out', m1, 'pos', 2);
    w(m1, 'neg', b1, 'neg', 2);
    w(b2, 'pos', s2, 'in', 0.5);
    w(s2, 'out', m2, 'pos', 2);
    w(m2, 'neg', b2, 'neg', 2);
    w(b1, 'neg', b2, 'neg', 1);
    const linkA = w(s1, 'out', link, 'in', 1.5);
    const linkB = w(link, 'out', s2, 'out', 1.5);
    const a = analyse(p);
    for (const cable of [linkA, linkB]) {
      const r = a.cables.find((c) => c.cableId === cable.id)!;
      // Nothing flows through the open link as drawn, but it must crank an engine when it is used.
      expect(r.crankCurrentA).toBe(0);
      expect(r.worst!.crankCurrentA).toBe(600);
      expect(r.worst!.label).toContain('Emergency parallel closed');
      expect(r.csa!).toBeGreaterThanOrEqual(25);
    }
    expect(a.checks.filter((c) => c.severity === 'error').map((c) => c.message)).toEqual([]);
  });
});

describe('bank energy budget and charging balance', () => {
  function rib(opts: { loadParams?: Record<string, unknown>; alternator?: Record<string, unknown> | false; starter?: Record<string, unknown> } = {}) {
    const p = newProject('t', {}, 'workboat');
    const add = (type: Parameters<typeof makeComponent>[1], params: Record<string, unknown> = {}) => {
      const c = makeComponent(p, type, 0, 0, params);
      p.components.push(c);
      return c;
    };
    const w = (a: { id: string }, ap: string, b: { id: string }, bp: string) =>
      p.cables.push(makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM: 1 }));
    const bat = add('battery', { voltage: 12, capacityAh: 75, chemistry: 'agm', name: 'Port' });
    const fuse = add('fuse', { rating: 40 });
    const load = add('dc-load', { amps: 30, voltage: 12, hoursPerDay: 4, dutyCycle: 1, ...opts.loadParams });
    w(bat, 'pos', fuse, 'in');
    w(fuse, 'out', load, 'pos');
    w(load, 'neg', bat, 'neg');
    const starter = add('starter', { amps: 600, voltage: 12, ...opts.starter });
    w(bat, 'pos', starter, 'pos');
    w(starter, 'neg', bat, 'neg');
    if (opts.alternator !== false) {
      const alt = add('alternator', { voltage: 12, ratedA: 75, ...opts.alternator });
      w(alt, 'pos', bat, 'pos');
      w(alt, 'neg', bat, 'neg');
    }
    const a = analyse(p);
    return { a, bank: a.banks[0], load, starter };
  }

  it('never reports more daily consumption than the peak load could draw in 24 hours', () => {
    for (const loadParams of [{}, { hoursPerDay: 51 }, { dutyCycle: 40 }, { hoursPerDay: 24, dutyCycle: 100 }]) {
      const { bank } = rib({ loadParams, starter: { hoursPerDay: 2 } });
      expect(bank.peakLoadA).toBeCloseTo(30);
      expect(bank.dailyAh).toBeLessThanOrEqual(bank.peakLoadA * 24 + 1e-6);
    }
  });

  it('leaves cranking out of the daily budget even if a starter carries running hours', () => {
    const { bank, starter } = rib({ starter: { hoursPerDay: 2 } });
    expect(bank.dailyAh).toBeCloseTo(120);
    expect(bank.averageLoadA).toBeCloseTo(5);
    expect(bank.loads.find((l) => l.loadId === starter.id)!.dailyWh).toBe(0);
  });

  it('flags hours over 24 and a duty cycle typed as a percentage, and caps them', () => {
    const { a, bank, load } = rib({ loadParams: { hoursPerDay: 51, dutyCycle: 40 } });
    expect(bank.dailyAh).toBeCloseTo(720);
    expect(a.checks.filter((c) => c.id === `usage-hours-${load.id}`)).toHaveLength(1);
    expect(a.checks.filter((c) => c.id === `usage-duty-${load.id}`)).toHaveLength(1);
  });

  it('reports charging and its surplus over the peak load from the same figure', () => {
    const { bank } = rib();
    expect(bank.chargeCurrentA).toBe(75);
    expect(bank.chargeSources).toHaveLength(1);
    expect(bank.chargeSources[0].amps).toBe(75);
    expect(bank.chargeCurrentA - bank.peakLoadA).toBeCloseTo(45);
    // An alternator is not a regulated charger, so the charge-rate check does not apply to it.
    expect(bank.chargerCurrentA).toBe(0);
    expect(bank.peakRuntimeHours).toBeCloseTo(bank.usableAh / 30);
  });

  it('warns on autonomy but says the charging exceeds the load when no running hours are entered', () => {
    const { a, bank } = rib();
    const f = a.checks.find((c) => c.id === `bank-autonomy-${bank.bankId}`)!;
    expect(f.severity).toBe('warning');
    expect(f.message).toContain('With no charging');
    expect(f.message).toContain('75 A, more than the 30 A peak load');
    expect(bank.chargeAhPerDay).toBeUndefined();
    expect(bank.chargeHoursMissing).toBe(true);
  });

  it('credits charging in the daily balance once running hours are entered', () => {
    const { a, bank } = rib({ alternator: { hoursPerDay: 4 } });
    expect(bank.chargeAhPerDay).toBeCloseTo(300);
    expect(bank.chargeHoursMissing).toBe(false);
    const f = a.checks.find((c) => c.id === `bank-autonomy-${bank.bankId}`)!;
    expect(f.severity).toBe('info');
    const short = rib({ alternator: { hoursPerDay: 1 } });
    expect(short.a.checks.find((c) => c.id === `bank-autonomy-${short.bank.bankId}`)!.severity).toBe('warning');
  });

  it('says so when nothing charges the bank', () => {
    const { a, bank } = rib({ alternator: false });
    expect(bank.chargeCurrentA).toBe(0);
    expect(a.checks.find((c) => c.id === `bank-autonomy-${bank.bankId}`)!.message).toContain('No charging source');
  });
});

describe('changeover control switch (COM, NO, NC)', () => {
  function bilge(opts: { operated?: boolean; alarm?: boolean } = {}) {
    const p = newProject('t', {}, 'workboat');
    const add = (type: Parameters<typeof makeComponent>[1], params: Record<string, unknown> = {}) => {
      const c = makeComponent(p, type, 0, 0, params);
      p.components.push(c);
      return c;
    };
    const w = (a: { id: string }, ap: string, b: { id: string }, bp: string, lengthM = 2) => {
      const cable = makeCable(p, { component: a.id, port: ap }, { component: b.id, port: bp }, { lengthM });
      p.cables.push(cable);
      return cable;
    };
    const bat = add('battery', { voltage: 12, capacityAh: 100, chemistry: 'agm' });
    const fuse = add('fuse', { rating: 15 });
    const sw = add('control-switch', { name: 'Float switch', closed: opts.operated ?? true });
    const pump = add('dc-load', { name: 'Bilge pump', amps: 8, voltage: 12, hoursPerDay: 0.5 });
    w(bat, 'pos', fuse, 'in', 0.2);
    w(fuse, 'out', sw, 'in');
    const pumpFeed = w(sw, 'out', pump, 'pos');
    w(pump, 'neg', bat, 'neg');
    let alarm: ReturnType<typeof add> | undefined;
    let alarmFeed: ReturnType<typeof w> | undefined;
    if (opts.alarm) {
      alarm = add('dc-load', { name: 'Status lamp', amps: 0.5, voltage: 12, hoursPerDay: 10 });
      alarmFeed = w(sw, 'nc', alarm, 'pos');
      w(alarm, 'neg', bat, 'neg');
    }
    return { p, a: analyse(p), bat, sw, pump, alarm, pumpFeed, alarmFeed };
  }

  it('has COM, NO and NC terminals and keeps the old port ids', () => {
    const { sw } = bilge();
    expect(portsOf(sw).map((x) => [x.id, x.label])).toEqual([['in', 'COM'], ['out', 'NO'], ['nc', 'NC']]);
  });

  it('feeds the NO contact when operated; drawn released, the load is noted as switched rather than broken', () => {
    const on = bilge({ operated: true });
    expect(on.a.loads.find((l) => l.loadId === on.pump.id)!.bankId).toBeDefined();
    expect(on.a.checks.some((c) => c.id === `switched-supply-${on.pump.id}`)).toBe(false);
    const off = bilge({ operated: false });
    expect(off.a.checks.some((c) => c.id === `no-supply-${off.pump.id}`)).toBe(false);
    expect(off.a.checks.find((c) => c.id === `switched-supply-${off.pump.id}`)!.message).toContain('only supplied with');
    expect(off.a.cables.find((c) => c.cableId === off.pumpFeed.id)!.provisional).toBeUndefined();
  });

  it('treats a load on the other contact as a complete circuit, not an error', () => {
    for (const operated of [true, false]) {
      const { a, pump, alarm, pumpFeed, alarmFeed } = bilge({ operated, alarm: true });
      expect(a.checks.filter((c) => c.id.startsWith('no-supply-'))).toHaveLength(0);
      const switched = operated ? alarm! : pump;
      const note = a.checks.find((c) => c.id === `switched-supply-${switched.id}`)!;
      expect(note.severity).toBe('info');
      expect(note.message).toContain(operated ? 'Float switch released' : 'Float switch operated');
      for (const l of [pump, alarm!]) {
        const load = a.loads.find((x) => x.loadId === l.id)!;
        expect(load.incomplete).toBeFalsy();
        expect(load.protection.map((x) => x.rating)).toEqual([15]);
      }
      for (const cable of [pumpFeed, alarmFeed!]) {
        const r = a.cables.find((x) => x.cableId === cable.id)!;
        expect(r.provisional).toBeUndefined();
        // Each is protected by the 15 A fuse, so it must carry at least that.
        expect(r.ampacityA!).toBeGreaterThanOrEqual(15);
      }
      // Both loads count on the bank: 8 A × 0.5 h + 0.5 A × 10 h.
      expect(a.banks[0].loads).toHaveLength(2);
      expect(a.banks[0].dailyAh).toBeCloseTo(9);
      expect(a.banks[0].peakLoadA).toBeCloseTo(8.5);
    }
  });

  it('never joins the NO and NC circuits to each other', () => {
    const { p, sw, pump, alarm } = bilge({ alarm: true });
    // Remove the supply: neither load may find the battery through the other contact.
    p.cables = p.cables.filter((c) => !(c.to.component === sw.id && c.to.port === 'in'));
    const a = analyse(p);
    expect(a.checks.find((c) => c.id === `no-supply-${pump.id}`)!.message).toContain('nothing is connected to its COM terminal');
    expect(a.checks.find((c) => c.id === `no-supply-${alarm!.id}`)!.message).toContain('is operated, so its NC contact is open');
  });
});
