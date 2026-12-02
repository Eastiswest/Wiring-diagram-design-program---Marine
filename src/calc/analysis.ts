/**
 * Full design analysis: load circuits, cable currents, automatic sizing,
 * voltage drop, battery bank budget and rule checks.
 */
import { CLB_LIMITS, clbBlock, isAcLoad, isDcLoad, isSelector, isStudFuse, jumpedGroups } from '../model/catalogue';
import type { Cable, Component, InsulationTemp, NetKind, Project, RulebookSettings, StandardId } from '../model/types';
import { portPositions } from '../ui/schematic/layout';
import { AMPACITY, CONDUCTOR_COLOURS, CSA_SIZES, ambientFactor, baseAmpacity, bundlingFactor } from '../data/cableTables';
import { workboatCode3Checks } from './workboat3';
import {
  buildNetwork,
  portKey,
  protectionOnPath,
  reachable,
  splitKey,
  trace,
  type Hop,
  type Network,
  type ProtectionOnPath,
} from './network';

const OPPOSITE_SIDE = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' } as const;

export const INVERTER_EFFICIENCY = 0.85;
export const DCDC_EFFICIENCY = 0.92;
export const CHARGER_EFFICIENCY = 0.9;
/** Minimum conductor size for power circuits, mm² */
export const MIN_POWER_CSA = 1;

export interface LoadCircuit {
  loadId: string;
  ref: string;
  name: string;
  kind: 'dc' | 'ac';
  voltage: number;
  /** Continuous design current, amps */
  currentA: number;
  watts: number;
  hoursPerDay: number;
  dutyCycle: number;
  /** Energy per day at the load, Wh */
  dailyWh: number;
  critical: boolean;
  category: string;
  /** Battery bank or AC source that supplies the load */
  sourceId?: string;
  sourceRef?: string;
  bankId?: string;
  supplyPath?: Hop[];
  returnPath?: Hop[];
  pePath?: Hop[];
  protection: ProtectionOnPath[];
  vdVolts?: number;
  vdPct?: number;
  vdLimitPct: number;
  /** For AC loads supplied from an inverter, the inverter's id */
  viaInverter?: string;
  /** For DC loads supplied through a DC-DC converter output */
  viaConverter?: string;
  /** Momentary load (engine cranking): sized on voltage drop, exempt from protection */
  intermittent?: boolean;
  /** The circuit is not complete; the paths, protection and voltage drop cover only the part that is drawn */
  incomplete?: boolean;
  issues: string[];
}

export interface CableResult {
  cableId: string;
  tag: string;
  kind: NetKind;
  fromLabel: string;
  toLabel: string;
  fromRef: string;
  toRef: string;
  fromPort: string;
  toPort: string;
  lengthM: number;
  loadCurrentA: number;
  chargeCurrentA: number;
  /** Momentary cranking current through this cable, amps */
  crankCurrentA: number;
  designCurrentA: number;
  /** Rating of the device protecting this cable, if any */
  protectedBy?: ProtectionOnPath;
  /** Current the cable must be rated for: max(design current, protection rating) */
  requiredA: number;
  autoCsa?: number;
  csa?: number;
  manual: boolean;
  deratingFactor: number;
  ampacityA?: number;
  vdVolts?: number;
  utilisationPct?: number;
  expectedColour: string;
  colourOk: boolean;
  insulationTemp: InsulationTemp;
  /** Direct stud connection (e.g. battery terminal to MRBF), no cable to size */
  stud?: boolean;
  /** Set when the cable is on a circuit that is not complete: why its current, and so its size, is provisional */
  provisional?: string;
  /** Set when another switch position loads this cable harder than the drawing as it stands, and so governs its size */
  worst?: { label: string; loadCurrentA: number; chargeCurrentA: number; crankCurrentA: number; requiredA: number; protectedBy?: ProtectionOnPath };
  issues: string[];
}

/** One charging source that can reach a bank. */
export interface ChargeContribution {
  sourceId: string;
  ref: string;
  name: string;
  type: string;
  /** Current it can deliver into this bank (limited by any relay on the way) */
  amps: number;
  /** Running hours per day, when entered on the source */
  hoursPerDay?: number;
  /** Reaches the bank through a split charge relay */
  viaRelay: boolean;
}

export interface BankAnalysis {
  bankId: string;
  name: string;
  batteryIds: string[];
  voltage: number;
  chemistry: string;
  capacityAh: number;
  usableAh: number;
  /** Energy the loads take in a day; never more than peakLoadA for 24 h */
  dailyAh: number;
  /** dailyAh spread over 24 h */
  averageLoadA: number;
  /** Every continuous load on at once. Cranking is excluded. */
  peakLoadA: number;
  /** Days the usable capacity lasts with no charging at all */
  autonomyDays: number;
  /** Hours the usable capacity lasts at peak load with no charging */
  peakRuntimeHours: number;
  chargeSources: ChargeContribution[];
  /** Charge available per day from the sources that have running hours entered; undefined when none has */
  chargeAhPerDay?: number;
  /** Some source reaching the bank has no running hours entered */
  chargeHoursMissing: boolean;
  /** All charge sources reaching the bank, amps */
  chargeCurrentA: number;
  /** Regulated chargers only (mains, DC-DC, solar), amps */
  chargerCurrentA: number;
  /** chargerCurrentA as a fraction of capacity */
  chargeRateC: number;
  loads: LoadCircuit[];
}

export interface AcSourceAnalysis {
  sourceId: string;
  ref: string;
  name: string;
  type: string;
  ratedA: number;
  connectedW: number;
  connectedA: number;
  utilisationPct: number;
  loads: LoadCircuit[];
}

export type Severity = 'error' | 'warning' | 'info';

export interface CheckResult {
  id: string;
  severity: Severity;
  message: string;
  componentIds: string[];
  cableIds: string[];
  standard?: StandardId | 'general';
  /** Clause of the standard the finding comes from, where it has one */
  clause?: string;
}

export interface Analysis {
  network: Network;
  loads: LoadCircuit[];
  cables: CableResult[];
  banks: BankAnalysis[];
  acSources: AcSourceAnalysis[];
  checks: CheckResult[];
}

const DC_SUPPLY_TYPES = new Set(['battery', 'dcdc']);
const AC_SOURCE_TYPES = new Set(['shore-inlet', 'generator', 'inverter', 'inverter-charger', 'isolation-transformer']);

function acSourcePort(c: Component, which: 'L' | 'N' | 'PE'): string {
  if (c.type === 'shore-inlet' || c.type === 'generator') return which;
  return `out${which}`;
}

function isAcSourcePort(c: Component, portId: string, which: 'L' | 'N' | 'PE'): boolean {
  return AC_SOURCE_TYPES.has(c.type) && acSourcePort(c, which) === portId;
}

export function cableDerating(cable: Cable, rulebook: RulebookSettings): number {
  const p = cable.params;
  let f = bundlingFactor(p.bundleCount || 1) * ambientFactor(p.ambientC ?? 30, p.insulationTemp);
  if (p.inEngineSpace && (p.ambientC ?? 30) <= 30) f *= rulebook.engineSpaceDerate;
  return f;
}

export function deratedAmpacity(csa: number, cable: Cable, rulebook: RulebookSettings): number {
  return baseAmpacity(csa, cable.params.insulationTemp) * cableDerating(cable, rulebook);
}

/** Smallest standard size whose derated capacity covers the required current. */
export function sizeForCurrent(requiredA: number, cable: Cable, rulebook: RulebookSettings, minCsa = MIN_POWER_CSA): number {
  const f = cableDerating(cable, rulebook);
  const table = AMPACITY[cable.params.insulationTemp];
  for (let i = 0; i < CSA_SIZES.length; i++) {
    if (CSA_SIZES[i] < minCsa) continue;
    if (table[i] * f >= requiredA) return CSA_SIZES[i];
  }
  return CSA_SIZES[CSA_SIZES.length - 1];
}

export function nextSize(csa: number): number | undefined {
  const i = CSA_SIZES.indexOf(csa as (typeof CSA_SIZES)[number]);
  if (i < 0) return CSA_SIZES.find((s) => s > csa);
  return CSA_SIZES[i + 1];
}

export function cableResistance(lengthM: number, csa: number, rulebook: RulebookSettings): number {
  return (rulebook.copperResistivity * lengthM) / csa;
}

function loadCurrent(c: Component): { currentA: number; watts: number; voltage: number } {
  const p = c.params;
  const voltage = p.voltage ?? 12;
  if (c.type === 'ac-load' || c.type === 'ac-socket') {
    const watts = p.watts ?? 0;
    const pf = p.powerFactor ?? 1;
    return { currentA: watts / (voltage * pf), watts, voltage };
  }
  if (p.amps !== undefined && p.amps > 0) return { currentA: p.amps, watts: p.amps * voltage, voltage };
  const watts = p.watts ?? 0;
  return { currentA: watts / voltage, watts, voltage };
}

function cablesOn(hops: Hop[] | undefined): string[] {
  return (hops ?? []).filter((h) => h.cableId).map((h) => h.cableId!);
}

/**
 * Walk a path from the source end to the load end and work out which
 * protection device protects each cable on the way.
 */
function assignProtection(net: Network, hops: Hop[], out: Map<string, ProtectionOnPath[]>, sourceFallback?: ProtectionOnPath) {
  let current: ProtectionOnPath | undefined = sourceFallback;
  for (let i = hops.length - 1; i >= 0; i--) {
    const h = hops[i];
    if (h.cableId) {
      if (current) (out.get(h.cableId) ?? out.set(h.cableId, []).get(h.cableId)!).push(current);
      continue;
    }
    const found = protectionOnPath(net, [h]);
    if (found.length) current = found[0];
  }
}

/** Findings from another switch position that are worth reporting alongside the drawing as it stands. */
const WORST_CASE_FINDINGS = ['cable-overload-', 'cable-underprotected-', 'vd-', 'unprotected-', 'prot-under-', 'voltage-mismatch-'];

/**
 * The other ways the boat can be switched, one change at a time:
 * each battery selector in its other position, and each open battery switch or
 * isolator (an emergency parallel link) closed with one of the normally closed ones
 * opened, which is how a link is used when a battery is flat or isolated.
 */
function switchingVariants(project: Project): { label: string; project: Project; contact?: boolean }[] {
  const wired = (id: string, port: string) => project.cables.some((w) => (w.from.component === id && w.from.port === port) || (w.to.component === id && w.to.port === port));
  const withParams = (changes: Map<string, Partial<Component['params']>>): Project => ({
    ...project,
    components: project.components.map((c) => (changes.has(c.id) ? { ...c, params: { ...c.params, ...changes.get(c.id) } } : c)),
  });
  const variants: { label: string; project: Project; contact?: boolean }[] = [];
  const name = (c: Component) => `${c.ref} ${c.params.name}`;
  // A changeover switch with both contacts in use: the contact that is open as drawn still needs sizing.
  for (const sw of project.components.filter((c) => c.type === 'control-switch')) {
    if (sw.params.switchAction === 'centre-off') {
      // A momentary centre-off switch makes neither contact as drawn: check each throw.
      for (const [position, port] of [['1', 'out'], ['2', 'nc']] as const) {
        if (wired(sw.id, 'in') && wired(sw.id, port)) variants.push({ label: `${name(sw)} held in position ${position}`, project: withParams(new Map([[sw.id, { position }]])), contact: true });
      }
      continue;
    }
    const operated = sw.params.closed !== false;
    if (!wired(sw.id, 'in') || !wired(sw.id, operated ? 'nc' : 'out')) continue;
    variants.push({ label: `${name(sw)} ${operated ? 'released' : 'operated'}`, project: withParams(new Map([[sw.id, { closed: !operated }]])), contact: true });
  }
  for (const sel of project.components.filter((c) => isSelector(c.type))) {
    const current = sel.params.position ?? (sel.type === 'battery-selector' ? 'both' : '1');
    for (const position of ['1', '2'] as const) {
      if (position === current || !wired(sel.id, `in${position}`) || !wired(sel.id, 'out')) continue;
      variants.push({ label: `${name(sel)} in position ${position}`, project: withParams(new Map([[sel.id, { position }]])) });
    }
  }
  const mainSwitches = project.components.filter((c) => c.type === 'battery-switch' || c.type === 'remote-isolator');
  const links = mainSwitches.filter((c) => c.params.closed === false && wired(c.id, 'in') && wired(c.id, 'out'));
  const closed = mainSwitches.filter((c) => c.params.closed !== false && wired(c.id, 'in') && wired(c.id, 'out'));
  for (const link of links) {
    for (const other of closed) {
      variants.push({
        label: `${name(link)} closed and ${name(other)} open`,
        project: withParams(new Map<string, Partial<Component['params']>>([[link.id, { closed: true }], [other.id, { closed: false }]])),
      });
    }
  }
  return variants.slice(0, 24);
}

/** Derive a bank's autonomy and charge figures from its loads and sources, and return the findings on them. */
function bankFindings(bank: BankAnalysis, rb: RulebookSettings): CheckResult[] {
  const checks: CheckResult[] = [];
  const dod = rb.dodByChemistry[bank.chemistry as keyof typeof rb.dodByChemistry] ?? 0.5;
  bank.usableAh = bank.capacityAh * dod;
  bank.autonomyDays = bank.dailyAh > 0 ? bank.usableAh / bank.dailyAh : Infinity;
  bank.averageLoadA = bank.dailyAh / 24;
  bank.peakRuntimeHours = bank.peakLoadA > 0 ? bank.usableAh / bank.peakLoadA : Infinity;
  bank.chargeRateC = bank.capacityAh > 0 ? bank.chargerCurrentA / bank.capacityAh : 0;
  const timed = bank.chargeSources.filter((x) => x.hoursPerDay !== undefined);
  bank.chargeHoursMissing = timed.length < bank.chargeSources.length;
  bank.chargeAhPerDay = timed.length ? timed.reduce((sum, x) => sum + x.amps * (x.hoursPerDay ?? 0), 0) : undefined;
  if (bank.dailyAh > 0 && bank.autonomyDays < rb.autonomyDays) {
    const hoursLeft = bank.autonomyDays * 24;
    const lasts = hoursLeft < 48 ? `${hoursLeft.toFixed(1)} h` : `${bank.autonomyDays.toFixed(1)} days`;
    const covered = bank.chargeAhPerDay !== undefined && bank.chargeAhPerDay >= bank.dailyAh;
    let charging: string;
    if (bank.chargeCurrentA === 0) {
      charging = 'No charging source reaches this bank.';
    } else if (bank.chargeAhPerDay === undefined) {
      charging =
        `Charging sources can deliver ${bank.chargeCurrentA.toFixed(0)} A, ${bank.chargeCurrentA >= bank.peakLoadA ? 'more' : 'less'} than the ${bank.peakLoadA.toFixed(0)} A peak load, ` +
        'so the bank holds up while they run. To credit that in the daily balance, enter running hours per day on the charging sources.';
    } else if (covered) {
      charging = `Charging returns up to ${bank.chargeAhPerDay.toFixed(0)} Ah/day, more than the loads take, so the bank is sustained as long as the sources run for the hours entered.`;
    } else {
      charging = `Charging returns only ${bank.chargeAhPerDay.toFixed(0)} Ah/day${bank.chargeHoursMissing ? ' from the sources with running hours entered' : ''}, less than the loads take.`;
    }
    checks.push({
      id: `bank-autonomy-${bank.bankId}`,
      severity: covered ? 'info' : 'warning',
      message:
        `${bank.name}: loads take ${bank.dailyAh.toFixed(0)} Ah/day (average ${bank.averageLoadA.toFixed(1)} A, peak ${bank.peakLoadA.toFixed(0)} A). ` +
        `With no charging the ${bank.usableAh.toFixed(0)} Ah usable lasts ${lasts}, below the ${rb.autonomyDays} day target. ${charging}`,
      componentIds: bank.batteryIds,
      cableIds: [],
      standard: 'BMEA',
    });
  }
  if (bank.chemistry !== 'lifepo4' && bank.chargeRateC > 0.3) {
    checks.push({
      id: `bank-charge-high-${bank.bankId}`,
      severity: 'warning',
      message: `${bank.name}: regulated charger current ${bank.chargerCurrentA.toFixed(0)} A is ${(bank.chargeRateC * 100).toFixed(0)} % of capacity, above the usual 30 % limit for lead-acid (alternator output excluded).`,
      componentIds: bank.batteryIds,
      cableIds: [],
      standard: 'BMEA',
    });
  }
  if (bank.chargeCurrentA === 0 && bank.loads.length) {
    checks.push({
      id: `bank-no-charge-${bank.bankId}`,
      severity: 'info',
      message: `${bank.name} has loads but no charging source connected.`,
      componentIds: bank.batteryIds,
      cableIds: [],
      standard: 'general',
    });
  }
  return checks;
}

/**
 * A load on the contact of a changeover switch that is open as drawn has no supply
 * in that position. It is a complete circuit in the other position, so take its
 * result from there: no "no supply" error, real cable sizes, and its consumption
 * counted on the bank that feeds it.
 */
function adoptSwitchedLoads(base: Analysis, alt: Analysis, label: string, rb: RulebookSettings) {
  const altCables = new Map(alt.cables.map((c) => [c.cableId, c]));
  const touched = new Set<BankAnalysis>();
  for (let i = 0; i < base.loads.length; i++) {
    const load = base.loads[i];
    if (!load.incomplete) continue;
    const other = alt.loads.find((l) => l.loadId === load.loadId && l.name === load.name && l.kind === load.kind);
    if (!other || other.incomplete) continue;
    base.loads[i] = other;
    const prefixes = load.kind === 'ac' ? ['ac-no-supply-', 'ac-no-neutral-', 'ac-no-pe-'] : ['no-supply-', 'no-return-'];
    const stale = new Set(prefixes.map((p) => `${p}${load.loadId}`).filter((id) => !alt.checks.some((c) => c.id === id)));
    base.checks = base.checks.filter((c) => !stale.has(c.id));
    base.checks.push({
      id: `switched-supply-${load.loadId}`,
      severity: 'info',
      message: `${other.ref} ${other.name} is only supplied with ${label}. Its cables and protection are checked for that position.`,
      componentIds: [load.loadId],
      cableIds: [],
      standard: 'general',
    });
    // Cables that were only a provisional guess as drawn take their result from the complete circuit.
    for (const r of base.cables) {
      const v = altCables.get(r.cableId);
      if (r.provisional && v && !v.provisional) Object.assign(r, v, { worst: undefined });
    }
    const bank = other.bankId ? base.banks.find((b) => b.bankId === other.bankId) : undefined;
    if (bank && !bank.loads.some((l) => l.loadId === other.loadId && l.name === other.name)) {
      bank.loads.push(other);
      bank.dailyAh += other.dailyWh / bank.voltage;
      if (!other.intermittent) bank.peakLoadA += other.currentA;
      touched.add(bank);
    }
  }
  for (const bank of touched) {
    const ids = new Set(['bank-autonomy-', 'bank-charge-high-', 'bank-no-charge-'].map((p) => `${p}${bank.bankId}`));
    base.checks = base.checks.filter((c) => !ids.has(c.id));
    base.checks.push(...bankFindings(bank, rb));
  }
}

/**
 * Analyse the design as drawn, then make sure every cable is also large enough
 * for the other switch positions: a cable on a selector's unselected input, or
 * on an emergency link that is normally open, carries nothing as drawn.
 */
export function analyse(project: Project): Analysis {
  const base = analyseAsDrawn(project);
  const variants = switchingVariants(project);
  if (!variants.length) return base;
  const rb = project.rulebook;
  const cableById = new Map(project.cables.map((w) => [w.id, w]));
  const known = new Set(base.checks.map((c) => c.id));
  for (const variant of variants) {
    const alt = analyseAsDrawn(variant.project);
    const altCables = new Map(alt.cables.map((c) => [c.cableId, c]));
    for (const r of base.cables) {
      const v = altCables.get(r.cableId);
      const cable = cableById.get(r.cableId);
      if (!v || !cable) continue;
      // A cable whose circuit is broken in this position only has a provisional figure there.
      if (v.provisional && !r.provisional) continue;
      const worstSoFar = r.worst ?? r;
      const larger = !r.manual && (v.csa ?? 0) > (r.csa ?? 0);
      if (larger || v.requiredA > worstSoFar.requiredA + 1e-9 || v.crankCurrentA > worstSoFar.crankCurrentA + 1e-9) {
        r.worst = { label: variant.label, loadCurrentA: v.loadCurrentA, chargeCurrentA: v.chargeCurrentA, crankCurrentA: v.crankCurrentA, requiredA: v.requiredA, protectedBy: v.protectedBy };
      }
      if (larger && v.csa) {
        r.csa = r.autoCsa = v.csa;
        r.ampacityA = deratedAmpacity(v.csa, cable, rb);
        r.vdVolts = r.designCurrentA * cableResistance(cable.params.lengthM, v.csa, rb);
        r.utilisationPct = r.ampacityA > 0 ? (Math.max(r.designCurrentA, v.designCurrentA) / r.ampacityA) * 100 : undefined;
      }
    }
    if (variant.contact) adoptSwitchedLoads(base, alt, variant.label, rb);
    for (const c of alt.checks) {
      if (known.has(c.id) || !WORST_CASE_FINDINGS.some((prefix) => c.id.startsWith(prefix))) continue;
      known.add(c.id);
      base.checks.push({ ...c, id: `${c.id}@${variant.label}`, message: `With ${variant.label}: ${c.message}` });
    }
  }
  const order: Record<Severity, number> = { error: 0, warning: 1, info: 2 };
  base.checks.sort((a, b) => order[a.severity] - order[b.severity]);
  return base;
}

/** The analysis of the design in the switch positions drawn. */
export function analyseAsDrawn(project: Project): Analysis {
  const net = buildNetwork(project);
  const rb = project.rulebook;
  const loads: LoadCircuit[] = [];
  const checks: CheckResult[] = [];
  const loadCurrentOnCable = new Map<string, number>();
  const chargeCurrentOnCable = new Map<string, number>();
  const crankCurrentOnCable = new Map<string, number>();
  const protectionOnCable = new Map<string, ProtectionOnPath[]>();
  const addCurrent = (map: Map<string, number>, hops: Hop[] | undefined, amps: number) => {
    for (const id of cablesOn(hops)) map.set(id, (map.get(id) ?? 0) + amps);
  };

  const comps = project.components;
  const byId = net.components;

  // ---- Net kind conflicts -------------------------------------------------
  for (const [netId, kinds] of net.conflictingNets) {
    const ids = new Set<string>();
    for (const [key, id] of net.netOf) if (id === netId) ids.add(splitKey(key).component);
    checks.push({
      id: `net-conflict-${netId}`,
      severity: 'error',
      message: `Conductors of different networks are joined: ${kinds.join(', ')}.`,
      componentIds: [...ids],
      cableIds: project.cables.filter((c) => net.netOf.get(portKey(c.from.component, c.from.port)) === netId).map((c) => c.id),
      standard: 'general',
    });
  }

  // ---- Circuits that are not complete yet ---------------------------------
  // A load with no path to a source must not leave its cables at zero amps: a cable is then
  // "sized" at the minimum and looks finished. Instead the load's current is carried along the
  // part of the circuit that is drawn, following the only way on from its terminal, and every
  // cable on that unfinished circuit is marked provisional.
  /** Cable id to the loads whose unfinished circuit it is on */
  const provisionalCables = new Map<string, Set<string>>();
  const joinedPorts = (start: string): string[] => {
    const seen = new Set([start]);
    const stack = [start];
    while (stack.length) for (const n of net.adj.get(stack.pop()!) ?? []) if (!n.cableId && !seen.has(n.to)) (seen.add(n.to), stack.push(n.to));
    return [...seen];
  };
  const provisionalChain = (start: string): Hop[] => {
    const hops: Hop[] = [];
    const used = new Set<string>();
    let at = start;
    for (let guard = 0; guard < 500; guard++) {
      const options: { from: string; to: string; cableId: string; deadEnd: boolean }[] = [];
      for (const port of joinedPorts(at)) {
        for (const n of net.adj.get(port) ?? []) {
          if (!n.cableId || used.has(n.cableId)) continue;
          // A cable that ends on a terminal with nothing beyond it (another load's terminal, say) is a branch, not the way on.
          const deadEnd = (net.adj.get(n.to) ?? []).every((x) => x.cableId === n.cableId);
          options.push({ from: port, to: n.to, cableId: n.cableId, deadEnd });
        }
      }
      const onward = options.filter((o) => !o.deadEnd);
      const next = onward.length === 1 ? onward[0] : options.length === 1 ? options[0] : undefined;
      if (!next) {
        // Where the drawn part ends on a fuse, breaker or panel circuit, that device still protects it.
        const through = joinedPorts(at).find((port) => port !== at);
        if (through && hops.length) hops.push({ from: at, to: through });
        break;
      }
      if (next.from !== at) hops.push({ from: at, to: next.from });
      hops.push({ from: next.from, to: next.to, cableId: next.cableId });
      used.add(next.cableId);
      at = next.to;
    }
    return hops;
  };
  /** Mark every cable electrically joined to this terminal as provisional, and return their ids. */
  const markProvisional = (start: string, reason: string /* the load, by ref and name */): string[] => {
    const ports = reachable(net, start);
    const ids = project.cables.filter((w) => ports.has(portKey(w.from.component, w.from.port)) || ports.has(portKey(w.to.component, w.to.port))).map((w) => w.id);
    for (const id of ids) (provisionalCables.get(id) ?? provisionalCables.set(id, new Set()).get(id)!).add(reason);
    return ids;
  };

  /**
   * Why a terminal has no path to a source: follow everything connected to it and report what
   * the trace reaches and the open switch, unselected input or unconnected terminal that stops it.
   */
  const explainNoSource = (start: string, self: string): string => {
    const ports = reachable(net, start);
    const has = (id: string, port: string) => ports.has(portKey(id, port));
    const reached = [...new Set([...ports].map((k) => splitKey(k).component))].filter((id) => id !== self).map((id) => byId.get(id)!).filter(Boolean);
    if (!reached.length) return ' Nothing is connected to this terminal.';
    const reasons: string[] = [];
    const open = (c: Component, port: string, label: string) => {
      if (has(c.id, port) && !isWired(c.id, port)) reasons.push(`${c.ref} ${c.params.name}: nothing is connected to its ${label} terminal`);
    };
    for (const c of reached) {
      const name = `${c.ref} ${c.params.name}`;
      switch (c.type) {
        case 'control-switch': {
          if (c.params.switchAction === 'centre-off') {
            if ((has(c.id, 'out') || has(c.id, 'nc')) && !has(c.id, 'in')) reasons.push(`${name} is a momentary switch at rest, so neither contact is made`);
            else open(c, 'in', 'COM');
            break;
          }
          const operated = c.params.closed !== false;
          const made = operated ? 'out' : 'nc';
          const broken = operated ? 'nc' : 'out';
          if (has(c.id, broken) && !has(c.id, 'in')) reasons.push(`${name} is ${operated ? 'operated' : 'released'}, so its ${operated ? 'NC' : 'NO'} contact is open`);
          else {
            open(c, 'in', 'COM');
            open(c, made, operated ? 'NO' : 'NC');
          }
          break;
        }
        case 'battery-switch':
        case 'remote-isolator':
          if (c.params.closed === false && has(c.id, 'in') !== has(c.id, 'out')) reasons.push(`${name} is set open`);
          else {
            open(c, 'in', 'IN');
            open(c, 'out', 'OUT');
          }
          break;
        case 'battery-selector':
        case 'battery-selector-12': {
          const pos = c.params.position ?? (c.type === 'battery-selector' ? 'both' : '1');
          if (pos === 'off') reasons.push(`${name} is set to OFF`);
          else {
            for (const n of ['1', '2'] as const) {
              const selected = pos === n || pos === 'both';
              if (selected) open(c, `in${n}`, `input ${n}`);
              else if (has(c.id, 'out') && isWired(c.id, `in${n}`)) reasons.push(`${name} is in position ${pos}, so its input ${n} is not connected through`);
            }
            open(c, 'out', 'COM');
          }
          break;
        }
        case 'split-charge-relay':
          if (has(c.id, 'a') !== has(c.id, 'b')) reasons.push(`${name} only joins its two sides while charging, so a load cannot draw through it`);
          break;
        case 'fuse':
        case 'breaker':
          open(c, 'in', 'IN');
          open(c, 'out', 'OUT');
          break;
        case 'terminal-fuse':
        case 'terminal-fuse-block':
          if (has(c.id, 'in') && !isWired(c.id, 'in')) reasons.push(`${name} is not joined to a battery terminal: its stud has no connection. Drag from its stud to the battery positive, or use "Add MRBF terminal fuse" on the battery`);
          break;
        case 'dc-panel':
          open(c, 'feed', 'feed');
          break;
        case 'ac-panel':
          open(c, 'feedL', 'L feed');
          break;
        case 'rcd':
        case 'ac-breaker-2p':
          open(c, 'inL', 'L in');
          open(c, 'outL', 'L out');
          break;
        case 'clb-block': {
          const circuits = c.params.circuits ?? [];
          if (!clbBlock(c.params).independent) open(c, 'feed', 'positive feed');
          else {
            for (const group of jumpedGroups(circuits)) {
              if (!group.some((x) => has(c.id, `in_${x.id}`))) continue;
              if (group.some((x) => isWired(c.id, `in_${x.id}`))) continue;
              const numbers = group.map((x) => circuits.indexOf(x) + 1);
              reasons.push(`${name}: input ${numbers.length > 1 ? `terminals ${numbers.join(', ')} are linked but none has` : `terminal ${numbers[0]} has no`} supply connected${numbers.length === 1 ? ', and it is not linked to a neighbouring input' : ''}`);
            }
          }
          break;
        }
        case 'alternator':
        case 'mppt':
        case 'charger':
          reasons.push(`${name} is a charge source, not a battery`);
          break;
        default:
          break;
      }
    }
    const names = reached.map((c) => c.ref);
    const list = names.length > 8 ? `${names.slice(0, 8).join(', ')} and ${names.length - 8} more` : names.join(', ');
    return ` Traced through ${list} without reaching a battery. ${reasons.length ? `It stops because: ${reasons.slice(0, 4).join('; ')}.` : 'None of those is connected on to a battery positive terminal.'}`;
  };

  // ---- DC loads (incl. inverters and converters as loads) -----------------
  const isWired = (id: string, port: string) => project.cables.some((w) => (w.from.component === id && w.from.port === port) || (w.to.component === id && w.to.port === port));
  /** The positive terminal that powers a remote isolator: its 24 hour supply if pulse operated, its coil if a contactor. */
  const controlPort = (c: Component) => (c.params.latching === false ? 'ctrl' : 'pwr');
  /** A remote isolator's control circuit is a load once its supply or ground terminal is wired. */
  const controlWired = (c: Component) => c.type === 'remote-isolator' && (isWired(c.id, controlPort(c)) || isWired(c.id, 'gnd'));
  const dcLoadComponents = comps.filter((c) => isDcLoad(c.type) || c.type === 'inverter' || c.type === 'inverter-charger' || c.type === 'dcdc' || controlWired(c));

  // A battery is always the preferred supply. Only when no battery is reachable
  // does a DC-DC converter output count as the source (a separate voltage system).
  // The return path must end at the same source the supply came from; negatives
  // are commoned between banks, so the nearest battery negative is often the wrong one.
  const traceDc = (c: Component, posPort: string, negPort: string) => {
    const target = (types: Set<string>, port: string, onlyId?: string) => (_k: string, comp: Component, p: { id: string }) =>
      types.has(comp.type) && p.id === port && comp.id !== c.id && (onlyId === undefined || comp.id === onlyId);
    const batteryOnly = new Set(['battery']);
    const supply = trace(net, portKey(c.id, posPort), target(batteryOnly, 'pos')) ?? trace(net, portKey(c.id, posPort), target(DC_SUPPLY_TYPES, 'pos'));
    const srcId = supply ? splitKey(supply.target).component : undefined;
    const ret =
      (srcId ? trace(net, portKey(c.id, negPort), target(DC_SUPPLY_TYPES, 'neg', srcId)) : undefined) ??
      trace(net, portKey(c.id, negPort), target(batteryOnly, 'neg')) ??
      trace(net, portKey(c.id, negPort), target(DC_SUPPLY_TYPES, 'neg'));
    return { supply, ret };
  };

  /**
   * Hours per day and duty cycle as used in the energy budget. Out-of-range
   * entries (more than 24 h, or a duty cycle typed as a percentage) would
   * otherwise give a daily figure the load could never draw.
   */
  const usage = (c: Component) => {
    const rawHours = c.params.hoursPerDay ?? 0;
    const rawDuty = c.params.dutyCycle ?? 1;
    const hours = Math.min(24, Math.max(0, rawHours));
    const duty = Math.min(1, Math.max(0, rawDuty));
    if (hours !== rawHours && !checks.some((x) => x.id === `usage-hours-${c.id}`)) {
      checks.push({
        id: `usage-hours-${c.id}`,
        severity: 'warning',
        message: `${c.ref} ${c.params.name}: hours per day is entered as ${rawHours}. It must be between 0 and 24, so ${hours} h is used in the energy budget.`,
        componentIds: [c.id],
        cableIds: [],
        standard: 'general',
      });
    }
    if (duty !== rawDuty && !checks.some((x) => x.id === `usage-duty-${c.id}`)) {
      checks.push({
        id: `usage-duty-${c.id}`,
        severity: 'warning',
        message: `${c.ref} ${c.params.name}: duty cycle is entered as ${rawDuty}. It is a fraction between 0 and 1 (0.4 means on for 40 % of the time), not a percentage, so ${duty} is used in the energy budget.`,
        componentIds: [c.id],
        cableIds: [],
        standard: 'general',
      });
    }
    return { hours, duty };
  };

  for (const c of dcLoadComponents) {
    const p = c.params;
    const voltage = p.voltage ?? 12;
    let currentA = 0;
    let watts = 0;
    let { hours } = usage(c);
    const { duty } = usage(c);
    let name = p.name;
    if (c.type === 'inverter' || c.type === 'inverter-charger') {
      const draw = (p.ratedW ?? 0) / (voltage * INVERTER_EFFICIENCY);
      currentA = Math.max(draw, p.chargerA ?? 0);
      watts = currentA * voltage;
      hours = 0; // daily energy comes from the AC loads it feeds, added later
      name = `${p.name} (DC side)`;
    } else if (c.type === 'dcdc') {
      const vin = p.inputVoltage ?? voltage;
      currentA = ((p.ratedA ?? 0) * voltage) / vin / DCDC_EFFICIENCY;
      watts = currentA * vin;
      hours = 0;
      name = `${p.name} (input)`;
    } else if (c.type === 'remote-isolator') {
      currentA = p.holdCurrentA ?? 0;
      watts = currentA * voltage;
      // Only a contactor held closed by its coil draws continuously.
      hours = p.latching === false && p.closed !== false ? 24 : 0;
      name = `${p.name} (control)`;
    } else {
      const lc = loadCurrent(c);
      currentA = lc.currentA;
      watts = lc.watts;
    }
    const posPort = c.type === 'dcdc' ? 'inpos' : c.type === 'remote-isolator' ? controlPort(c) : 'pos';
    const negPort = c.type === 'dcdc' ? 'inneg' : c.type === 'remote-isolator' ? 'gnd' : 'neg';
    const { supply, ret } = traceDc(c, posPort, negPort);
    const supplyVoltage = c.type === 'dcdc' ? (p.inputVoltage ?? voltage) : voltage;
    const intermittent = c.type === 'starter';
    // Cranking lasts seconds: it sizes the cables but is not part of the daily energy budget.
    if (intermittent) hours = 0;
    const load: LoadCircuit = {
      loadId: c.id,
      ref: c.ref,
      name,
      kind: 'dc',
      intermittent,
      voltage: supplyVoltage,
      currentA,
      watts,
      hoursPerDay: hours,
      dutyCycle: duty,
      dailyWh: watts * hours * duty,
      critical: p.critical ?? false,
      category: p.category ?? 'other',
      supplyPath: supply?.hops,
      returnPath: ret?.hops,
      protection: supply ? protectionOnPath(net, supply.hops) : [],
      vdLimitPct: intermittent ? (rb.starterVdPct ?? 5) : p.critical ? rb.dcCriticalVdPct : rb.dcGeneralVdPct,
      issues: [],
    };
    if (supply) {
      const src = byId.get(splitKey(supply.target).component)!;
      load.sourceId = src.id;
      load.sourceRef = src.ref;
      if (src.type === 'battery') load.bankId = src.params.bankId ?? src.id;
      else if (src.type === 'dcdc') load.viaConverter = src.id;
      const srcVoltage = src.params.voltage ?? 12;
      if (Math.abs(srcVoltage - supplyVoltage) > 0.5) {
        load.issues.push(`Load is ${supplyVoltage} V but its supply ${src.ref} is ${srcVoltage} V.`);
        checks.push({
          id: `voltage-mismatch-${c.id}`,
          severity: 'error',
          message: `${c.ref} ${p.name} is rated ${supplyVoltage} V but is supplied from ${src.ref} ${src.params.name} at ${srcVoltage} V.`,
          componentIds: [c.id, src.id],
          cableIds: [],
          standard: 'general',
        });
      }
    } else {
      load.issues.push('No path from the positive terminal to a battery or converter output.');
      load.incomplete = true;
      load.supplyPath = provisionalChain(portKey(c.id, posPort));
      load.protection = protectionOnPath(net, load.supplyPath);
      assignProtection(net, load.supplyPath, protectionOnCable);
      const affected = markProvisional(portKey(c.id, posPort), `${c.ref} ${p.name}`);
      checks.push({
        id: `no-supply-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name}: ${c.type === 'remote-isolator' ? (posPort === 'pwr' ? 'the +24H control supply' : 'the coil terminal') : 'positive terminal'} has no path to a battery or DC-DC output.${explainNoSource(portKey(c.id, posPort), c.id)}${affected.length ? ' Until then its cables are sized provisionally.' : ''}`,
        componentIds: [c.id],
        cableIds: affected,
        standard: 'general',
      });
    }
    if (!ret) {
      load.issues.push('No path from the negative terminal back to the battery.');
      load.incomplete = true;
      load.returnPath = provisionalChain(portKey(c.id, negPort));
      const affected = markProvisional(portKey(c.id, negPort), `${c.ref} ${p.name}`);
      checks.push({
        id: `no-return-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name}: negative terminal has no return path to the battery.${affected.length ? ' The cables on this unfinished return are sized provisionally from the loads wired to them.' : ''}`,
        componentIds: [c.id],
        cableIds: affected,
        standard: 'general',
      });
    }
    if (supply && load.protection.length === 0 && intermittent) {
      checks.push({
        id: `starter-unprotected-${c.id}`,
        severity: 'info',
        message: `${c.ref} ${p.name}: cranking circuit has no overcurrent protection. This is permitted for engine cranking conductors; keep the run short and well supported.`,
        componentIds: [c.id],
        cableIds: cablesOn(supply.hops),
        standard: 'ISO10133',
      });
    } else if (supply && load.protection.length === 0) {
      load.issues.push('No overcurrent protection on the positive supply.');
      checks.push({
        id: `unprotected-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name} has no fuse or breaker between it and ${load.sourceRef}.`,
        componentIds: [c.id],
        cableIds: cablesOn(supply.hops),
        standard: 'ISO10133',
      });
    }
    if (supply) assignProtection(net, supply.hops, protectionOnCable);
    // load.supplyPath / returnPath are the traced paths, or the drawn part of an unfinished circuit.
    if (intermittent) {
      addCurrent(crankCurrentOnCable, load.supplyPath, currentA);
      addCurrent(crankCurrentOnCable, load.returnPath, currentA);
    } else {
      addCurrent(loadCurrentOnCable, load.supplyPath, currentA);
      addCurrent(loadCurrentOnCable, load.returnPath, currentA);
    }
    loads.push(load);
  }

  // ---- AC loads -----------------------------------------------------------
  const acLeafLoads = comps.filter((c) => isAcLoad(c.type) || c.type === 'charger');
  const acPassThrough = comps.filter((c) => c.type === 'inverter-charger' || c.type === 'isolation-transformer');

  const traceAc = (c: Component, lPort: string, nPort: string, pePort: string) => {
    const supply = trace(net, portKey(c.id, lPort), (_k, comp, port) => comp.id !== c.id && isAcSourcePort(comp, port.id, 'L'));
    const srcId = supply ? splitKey(supply.target).component : undefined;
    const ret = trace(
      net,
      portKey(c.id, nPort),
      (_k, comp, port) => comp.id !== c.id && isAcSourcePort(comp, port.id, 'N') && (srcId === undefined || comp.id === srcId),
    );
    const pe = trace(
      net,
      portKey(c.id, pePort),
      (_k, comp, port) => comp.id !== c.id && ((isAcSourcePort(comp, port.id, 'PE') && (srcId === undefined || comp.id === srcId)) || (comp.type === 'earth-plate' && port.id === 'pe')),
    );
    return { supply, ret, pe };
  };

  const makeAcLoad = (c: Component, currentA: number, watts: number, hours: number, name: string, ports: [string, string, string]): LoadCircuit => {
    const p = c.params;
    const { supply, ret, pe } = traceAc(c, ports[0], ports[1], ports[2]);
    const load: LoadCircuit = {
      loadId: c.id,
      ref: c.ref,
      name,
      kind: 'ac',
      voltage: 230,
      currentA,
      watts,
      hoursPerDay: hours,
      dutyCycle: Math.min(1, Math.max(0, p.dutyCycle ?? 1)),
      dailyWh: watts * hours * Math.min(1, Math.max(0, p.dutyCycle ?? 1)),
      critical: p.critical ?? false,
      category: p.category ?? 'other',
      supplyPath: supply?.hops,
      returnPath: ret?.hops,
      pePath: pe?.hops,
      protection: supply ? protectionOnPath(net, supply.hops) : [],
      vdLimitPct: rb.acVdPct,
      issues: [],
    };
    if (supply) {
      const src = byId.get(splitKey(supply.target).component)!;
      load.sourceId = src.id;
      load.sourceRef = src.ref;
      if (src.type === 'inverter' || src.type === 'inverter-charger') load.viaInverter = src.id;
    } else {
      load.issues.push('No path from L to an AC source.');
      load.incomplete = true;
      load.supplyPath = provisionalChain(portKey(c.id, ports[0]));
      load.protection = protectionOnPath(net, load.supplyPath);
      assignProtection(net, load.supplyPath, protectionOnCable);
      const affected = markProvisional(portKey(c.id, ports[0]), `${c.ref} ${p.name}`);
      checks.push({
        id: `ac-no-supply-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name}: line terminal has no path to shore, generator, inverter or transformer.${explainNoSource(portKey(c.id, ports[0]), c.id).replace('without reaching a battery', 'without reaching an AC source').replace('connected on to a battery positive terminal', 'connected on to an AC source')}${affected.length ? ' Until then its cables are sized provisionally.' : ''}`,
        componentIds: [c.id],
        cableIds: affected,
        standard: 'general',
      });
    }
    if (!ret) {
      load.issues.push('No neutral return to the source.');
      load.incomplete = true;
      load.returnPath = provisionalChain(portKey(c.id, ports[1]));
      const affected = markProvisional(portKey(c.id, ports[1]), `${c.ref} ${p.name}`);
      checks.push({
        id: `ac-no-neutral-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name}: neutral has no return path to its source.${affected.length ? ' The cables on this unfinished neutral are sized provisionally from the loads wired to them.' : ''}`,
        componentIds: [c.id],
        cableIds: affected,
        standard: 'ISO13297',
      });
    }
    if (!pe) {
      load.issues.push('No protective earth.');
      checks.push({
        id: `ac-no-pe-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name}: protective earth is not connected back to the source earth or hull earth.`,
        componentIds: [c.id],
        cableIds: [],
        standard: 'ISO13297',
      });
    }
    if (supply && load.protection.length === 0) {
      load.issues.push('No overcurrent protection on L.');
      checks.push({
        id: `ac-unprotected-${c.id}`,
        severity: 'error',
        message: `${c.ref} ${p.name} has no breaker between it and ${load.sourceRef}.`,
        componentIds: [c.id],
        cableIds: cablesOn(supply.hops),
        standard: 'ISO13297',
      });
    }
    if (supply) {
      const src = byId.get(splitKey(supply.target).component)!;
      const fallback: ProtectionOnPath | undefined =
        src.type === 'shore-inlet'
          ? { componentId: src.id, ref: src.ref, name: 'Shore pedestal breaker', rating: src.params.ratedA ?? 16, protectionType: 'MCB' }
          : undefined;
      assignProtection(net, supply.hops, protectionOnCable, fallback);
    }
    addCurrent(loadCurrentOnCable, load.supplyPath, currentA);
    addCurrent(loadCurrentOnCable, load.returnPath, currentA);
    return load;
  };

  for (const c of acLeafLoads) {
    const p = c.params;
    if (c.type === 'charger') {
      const dcV = p.voltage ?? 12;
      const inputW = ((p.ratedA ?? 0) * dcV) / CHARGER_EFFICIENCY;
      loads.push(makeAcLoad(c, inputW / 230, inputW, usage(c).hours, `${p.name} (AC input)`, ['inL', 'inN', 'inPE']));
    } else {
      const lc = loadCurrent(c);
      loads.push(makeAcLoad(c, lc.currentA, lc.watts, usage(c).hours, p.name, ['L', 'N', 'PE']));
    }
  }
  // Pass-through devices: their AC input carries whatever they feed downstream.
  for (const c of acPassThrough) {
    const p = c.params;
    const downstream = loads.filter((l) => l.kind === 'ac' && l.sourceId === c.id);
    const downstreamA = downstream.reduce((s, l) => s + l.currentA, 0);
    const downstreamW = downstream.reduce((s, l) => s + l.watts, 0);
    let currentA = downstreamA;
    let watts = downstreamW;
    if (c.type === 'inverter-charger') {
      const chargerInW = ((p.chargerA ?? 0) * (p.voltage ?? 12)) / CHARGER_EFFICIENCY;
      currentA += chargerInW / 230;
      watts += chargerInW;
    }
    loads.push(makeAcLoad(c, currentA, watts, 0, `${p.name} (AC input)`, ['inL', 'inN', 'inPE']));
  }

  // ---- Remote isolator OPEN and CLOSE inputs --------------------------------
  // These carry a pulse from a momentary switch, so there is no path as drawn. Follow them
  // through the control switch in any position to find the fuse that protects the wiring.
  const pulseIsolators = comps.filter((c) => c.type === 'remote-isolator' && c.params.latching !== false);
  const signalPaths = new Map<string, { hops: Hop[]; protection: ProtectionOnPath[] } | null>();
  if (pulseIsolators.some((c) => isWired(c.id, 'open') || isWired(c.id, 'close'))) {
    const controlNet = buildNetwork({
      ...project,
      components: comps.map((c) => (c.type === 'control-switch' ? { ...c, params: { ...c.params, position: 'both' as const } } : c)),
    });
    for (const iso of pulseIsolators) {
      for (const port of ['open', 'close']) {
        if (!isWired(iso.id, port)) continue;
        const path = trace(controlNet, portKey(iso.id, port), (_k, comp, pd) => comp.type === 'battery' && pd.id === 'pos');
        if (!path) {
          signalPaths.set(`${iso.id}:${port}`, null);
          continue;
        }
        assignProtection(controlNet, path.hops, protectionOnCable);
        signalPaths.set(`${iso.id}:${port}`, { hops: path.hops, protection: protectionOnPath(controlNet, path.hops) });
      }
    }
  }

  // ---- Charging sources ---------------------------------------------------
  const chargeSources = comps.filter((c) => ['alternator', 'mppt', 'dcdc', 'charger', 'inverter-charger'].includes(c.type));
  const chargeIntoBank = new Map<string, number>();
  /** Charge current from regulated chargers only (alternators are limited by battery acceptance). */
  const chargerIntoBank = new Map<string, number>();
  /** Every source that can charge a bank, for the summary and the daily balance. */
  const chargeSourcesOfBank = new Map<string, ChargeContribution[]>();
  const creditCharge = (bankId: string, c: Component, amps: number, viaRelay: boolean) => {
    chargeIntoBank.set(bankId, (chargeIntoBank.get(bankId) ?? 0) + amps);
    if (c.type !== 'alternator') chargerIntoBank.set(bankId, (chargerIntoBank.get(bankId) ?? 0) + amps);
    const raw = c.params.hoursPerDay;
    const list = chargeSourcesOfBank.get(bankId) ?? [];
    list.push({
      sourceId: c.id,
      ref: c.ref,
      name: c.params.name,
      type: c.type,
      amps,
      hoursPerDay: raw === undefined ? undefined : usage(c).hours,
      viaRelay,
    });
    chargeSourcesOfBank.set(bankId, list);
  };
  // While charging, split charge relays are closed: a second network models that state.
  const relays = comps.filter((c) => c.type === 'split-charge-relay');
  const relayIds = new Set(relays.map((r) => r.id));
  const chargeNet = relays.length
    ? buildNetwork({ ...project, components: comps.map((c) => (c.type === 'split-charge-relay' ? { ...c, params: { ...c.params, closed: true } } : c)) })
    : net;
  const allBatteries = comps.filter((c) => c.type === 'battery');
  for (const c of chargeSources) {
    const amps = c.type === 'inverter-charger' ? (c.params.chargerA ?? 0) : (c.params.ratedA ?? 0);
    if (!amps) continue;
    const sup = trace(net, portKey(c.id, 'pos'), (_k, comp, port) => comp.type === 'battery' && port.id === 'pos');
    const supId = sup ? splitKey(sup.target).component : undefined;
    const ret =
      (supId ? trace(net, portKey(c.id, 'neg'), (_k, comp, port) => comp.id === supId && port.id === 'neg') : undefined) ??
      trace(net, portKey(c.id, 'neg'), (_k, comp, port) => comp.type === 'battery' && port.id === 'neg');
    if (sup) {
      const bat = byId.get(splitKey(sup.target).component)!;
      const bankId = bat.params.bankId ?? bat.id;
      creditCharge(bankId, c, amps, false);
      // The cable between a charge source and the battery needs its own protection at the battery end.
      const prot = protectionOnPath(net, sup.hops);
      if (prot.length === 0 && c.type !== 'inverter-charger') {
        checks.push({
          id: `charge-unprotected-${c.id}`,
          severity: c.type === 'alternator' ? 'warning' : 'error',
          message: `${c.ref} ${c.params.name}: charging cable to ${bat.ref} has no overcurrent protection${c.type === 'alternator' ? ' (permitted for alternator output if the cable is short and the standard allows it)' : ''}.`,
          componentIds: [c.id, bat.id],
          cableIds: cablesOn(sup.hops),
          standard: 'ISO10133',
        });
      }
      assignProtection(net, sup.hops, protectionOnCable);
    } else {
      checks.push({
        id: `charge-no-battery-${c.id}`,
        severity: 'warning',
        message: `${c.ref} ${c.params.name}: output is not connected to a battery.`,
        componentIds: [c.id],
        cableIds: [],
        standard: 'general',
      });
    }
    // Per-cable charge current from this source: the largest over all the banks it reaches.
    const local = new Map<string, number>();
    const setMax = (hops: Hop[] | undefined, a: number) => {
      for (const id of cablesOn(hops)) local.set(id, Math.max(local.get(id) ?? 0, a));
    };
    setMax(sup?.hops, amps);
    setMax(ret?.hops, amps);
    if (sup && relays.length) {
      const first = byId.get(splitKey(sup.target).component)!;
      const reached = new Set([first.params.bankId ?? first.id]);
      for (const other of allBatteries) {
        const bankId = other.params.bankId ?? other.id;
        if (reached.has(bankId)) continue;
        const path = trace(chargeNet, portKey(c.id, 'pos'), (_k, comp, port) => comp.id === other.id && port.id === 'pos');
        if (!path) continue;
        const crossings = path.hops.filter((h) => !h.cableId && relayIds.has(splitKey(h.from).component));
        if (!crossings.length) continue;
        let limit = amps;
        let allowed = true;
        for (const h of crossings) {
          const relay = byId.get(splitKey(h.from).component)!;
          // A single-sensing relay only closes when side A is the one being charged.
          if (splitKey(h.from).port === 'b' && relay.params.dualSense === false) allowed = false;
          const rating = relay.params.ratedA ?? Infinity;
          if (amps > rating && !checks.some((x) => x.id === `relay-rating-${relay.id}-${c.id}`)) {
            checks.push({
              id: `relay-rating-${relay.id}-${c.id}`,
              severity: 'warning',
              message: `${relay.ref} ${relay.params.name} is rated ${rating} A but ${c.ref} ${c.params.name} can deliver ${amps} A through it into a discharged bank.`,
              componentIds: [relay.id, c.id],
              cableIds: [],
              standard: 'BMEA',
            });
          }
          limit = Math.min(limit, rating);
        }
        if (!allowed) continue;
        reached.add(bankId);
        creditCharge(bankId, c, limit, true);
        setMax(path.hops, limit);
        setMax(trace(net, portKey(c.id, 'neg'), (_k, comp, port) => comp.id === other.id && port.id === 'neg')?.hops, limit);
        assignProtection(chargeNet, path.hops, protectionOnCable);
      }
    }
    for (const [id, a] of local) chargeCurrentOnCable.set(id, (chargeCurrentOnCable.get(id) ?? 0) + a);
  }

  // ---- Split charge relays ---------------------------------------------------
  for (const relay of relays) {
    const rp = relay.params;
    const wired = (port: string) => project.cables.some((w) => (w.from.component === relay.id && w.from.port === port) || (w.to.component === relay.id && w.to.port === port));
    const warn = (id: string, message: string, extra: string[] = []) =>
      checks.push({ id: `relay-${id}-${relay.id}`, severity: 'warning', message, componentIds: [relay.id, ...extra], cableIds: [], standard: 'BMEA' });
    if (!wired('gnd')) warn('gnd', `${relay.ref} ${rp.name}: the ground terminal is not connected. The relay needs a negative connection to operate.`);
    if (rp.relayType === 'ignition' && !wired('ign')) warn('ign', `${relay.ref} ${rp.name} is ignition switched but its IGN terminal is not connected.`);
    const sides = (['a', 'b'] as const).map((port) => {
      const t = wired(port) ? trace(net, portKey(relay.id, port), (_k, comp, p) => comp.type === 'battery' && p.id === 'pos') : undefined;
      return { port, t, bat: t ? byId.get(splitKey(t.target).component) : undefined };
    });
    for (const side of sides) {
      if (!side.bat || !side.t) {
        warn(`side-${side.port}`, `${relay.ref} ${rp.name}: side ${side.port.toUpperCase()} is not connected to a battery.`);
      } else if (protectionOnPath(net, side.t.hops).length === 0) {
        warn(
          `fuse-${side.port}`,
          `${relay.ref} ${rp.name}: no fuse between side ${side.port.toUpperCase()} and ${side.bat.ref} ${side.bat.params.name}. The link between the banks is fed from a battery at each end and needs protection at both.`,
          [side.bat.id],
        );
      }
    }
    const [sa, sb] = sides;
    if (sa.bat && sb.bat) {
      const va = sa.bat.params.voltage ?? 12;
      const vb = sb.bat.params.voltage ?? 12;
      if ((sa.bat.params.bankId ?? sa.bat.id) === (sb.bat.params.bankId ?? sb.bat.id)) {
        warn('same-bank', `${relay.ref} ${rp.name} has both sides on the same bank, so it does nothing.`);
      } else if (Math.abs(va - vb) > 0.5) {
        checks.push({
          id: `relay-voltage-${relay.id}`,
          severity: 'error',
          message: `${relay.ref} ${rp.name} joins ${sa.bat.ref} (${va} V) to ${sb.bat.ref} (${vb} V).`,
          componentIds: [relay.id, sa.bat.id, sb.bat.id],
          cableIds: [],
          standard: 'general',
        });
      } else if ((sa.bat.params.chemistry === 'lifepo4') !== (sb.bat.params.chemistry === 'lifepo4')) {
        warn('chemistry', `${relay.ref} ${rp.name} parallels a lithium bank with a lead-acid bank while charging. A DC-DC charger is the usual way to charge lithium from an alternator.`, [sa.bat.id, sb.bat.id]);
      }
    }
  }

  // ---- Battery interconnects --------------------------------------------------
  // Cables joining batteries of the same bank share the bank's current in a way the
  // path trace cannot see, so they are sized for the whole bank's load or charge current.
  const bankOf = (c: Component) => c.params.bankId ?? c.id;
  // Continuous loads add up. Cranking is momentary and one engine is started at a time,
  // so an interconnect sees the largest starter, as a cranking current, not a continuous one.
  const bankLoadA = new Map<string, number>();
  const bankCrankA = new Map<string, number>();
  for (const l of loads) {
    if (l.kind !== 'dc' || !l.bankId) continue;
    if (l.intermittent) bankCrankA.set(l.bankId, Math.max(bankCrankA.get(l.bankId) ?? 0, l.currentA));
    else bankLoadA.set(l.bankId, (bankLoadA.get(l.bankId) ?? 0) + l.currentA);
  }
  const interconnects = new Set<string>();
  for (const cable of project.cables) {
    const a = byId.get(cable.from.component);
    const b = byId.get(cable.to.component);
    if (!a || !b || a.type !== 'battery' || b.type !== 'battery' || bankOf(a) !== bankOf(b)) continue;
    const bankId = bankOf(a);
    interconnects.add(cable.id);
    loadCurrentOnCable.set(cable.id, Math.max(loadCurrentOnCable.get(cable.id) ?? 0, bankLoadA.get(bankId) ?? 0));
    chargeCurrentOnCable.set(cable.id, Math.max(chargeCurrentOnCable.get(cable.id) ?? 0, chargeIntoBank.get(bankId) ?? 0));
    crankCurrentOnCable.set(cable.id, Math.max(crankCurrentOnCable.get(cable.id) ?? 0, bankCrankA.get(bankId) ?? 0));
  }

  // ---- Cable results and automatic sizing ---------------------------------
  const cableResults = new Map<string, CableResult>();
  for (const cable of project.cables) {
    const from = byId.get(cable.from.component);
    const to = byId.get(cable.to.component);
    if (!from || !to) continue;
    const kind = net.cableKind.get(cable.id) ?? 'any';
    const loadA = loadCurrentOnCable.get(cable.id) ?? 0;
    const chargeA = chargeCurrentOnCable.get(cable.id) ?? 0;
    const designA = Math.max(loadA, chargeA);
    const prots = protectionOnCable.get(cable.id) ?? [];
    const protectedBy = prots.length ? prots.reduce((a, b) => (a.rating <= b.rating ? a : b)) : undefined;
    const requiredA = Math.max(designA, kind === 'ac-PE' || kind === 'bond' ? 0 : (protectedBy?.rating ?? 0));
    const expected = CONDUCTOR_COLOURS[kind] ?? CONDUCTOR_COLOURS.any;
    const colour = (cable.params.colour ?? '').trim().toLowerCase();
    const colourOk = !colour || expected.accepted.length === 0 || expected.accepted.includes(colour);
    const onStud = [cable.from, cable.to].some((end) => isStudFuse(byId.get(end.component)?.type) && end.port === 'in') && cable.params.lengthM <= 0;
    const isPower = !['n2k', 'any'].includes(kind) && !onStud;
    const r: CableResult = {
      cableId: cable.id,
      tag: cable.params.tag,
      kind,
      fromLabel: `${from.ref} ${from.params.name}`,
      toLabel: `${to.ref} ${to.params.name}`,
      fromRef: from.ref,
      toRef: to.ref,
      fromPort: cable.from.port,
      toPort: cable.to.port,
      lengthM: cable.params.lengthM,
      loadCurrentA: loadA,
      chargeCurrentA: chargeA,
      crankCurrentA: crankCurrentOnCable.get(cable.id) ?? 0,
      designCurrentA: designA,
      protectedBy,
      requiredA,
      manual: cable.params.csa !== undefined,
      deratingFactor: cableDerating(cable, rb),
      expectedColour: expected.name,
      colourOk,
      insulationTemp: cable.params.insulationTemp,
      stud: onStud,
      provisional: provisionalCables.has(cable.id) ? `The circuit of ${[...provisionalCables.get(cable.id)!].join(' and ')} is not complete` : undefined,
      issues: [],
    };
    if (r.provisional) r.issues.push(`Provisional size. ${r.provisional}.`);
    if (isPower) {
      r.autoCsa = sizeForCurrent(requiredA, cable, rb);
      r.csa = cable.params.csa ?? r.autoCsa;
    } else {
      r.csa = cable.params.csa;
    }
    cableResults.set(cable.id, r);
  }

  // Voltage drop: iterate, upsizing automatic cables on the worst path.
  const pathCurrent = (load: LoadCircuit, r: CableResult) => (load.intermittent ? r.crankCurrentA : r.loadCurrentA);
  const computeVd = (load: LoadCircuit): number => {
    let vd = 0;
    for (const id of [...cablesOn(load.supplyPath), ...cablesOn(load.returnPath)]) {
      const r = cableResults.get(id);
      const cable = net.cables.get(id);
      if (!r || !cable || !r.csa) continue;
      vd += pathCurrent(load, r) * cableResistance(cable.params.lengthM, r.csa, rb);
    }
    return vd;
  };
  for (let iter = 0; iter < 200; iter++) {
    let changed = false;
    for (const load of loads) {
      if (!load.supplyPath && !load.returnPath) continue;
      const vd = computeVd(load);
      const pct = (vd / load.voltage) * 100;
      if (pct <= load.vdLimitPct) continue;
      // Pick the automatic cable with the largest contribution that can still grow.
      let best: CableResult | undefined;
      let bestScore = -1;
      for (const id of [...cablesOn(load.supplyPath), ...cablesOn(load.returnPath)]) {
        const r = cableResults.get(id);
        const cable = net.cables.get(id);
        if (!r || !cable || r.manual || !r.csa || !nextSize(r.csa)) continue;
        const score = pathCurrent(load, r) * cableResistance(cable.params.lengthM, r.csa, rb);
        if (score > bestScore) {
          bestScore = score;
          best = r;
        }
      }
      if (best && best.csa) {
        best.csa = nextSize(best.csa)!;
        best.autoCsa = best.csa;
        changed = true;
      }
    }
    if (!changed) break;
  }
  for (const load of loads) {
    if (!load.supplyPath && !load.returnPath) continue;
    load.vdVolts = computeVd(load);
    load.vdPct = (load.vdVolts / load.voltage) * 100;
    // An unfinished circuit already carries an error; its drop is only part of the story.
    if (!load.incomplete && load.vdPct > load.vdLimitPct + 1e-9) {
      load.issues.push(`Voltage drop ${load.vdPct.toFixed(1)} % exceeds ${load.vdLimitPct} %.`);
      checks.push({
        id: `vd-${load.loadId}`,
        severity: 'error',
        message: `${load.ref} ${load.name}: voltage drop ${load.vdPct.toFixed(1)} % exceeds the ${load.vdLimitPct} % limit for ${load.critical ? 'critical' : 'general'} ${load.kind.toUpperCase()} circuits. Fixed-size cables on the path need upsizing.`,
        componentIds: [load.loadId],
        cableIds: [...cablesOn(load.supplyPath), ...cablesOn(load.returnPath)],
        standard: load.kind === 'dc' ? 'ISO10133' : 'ISO13297',
      });
    }
  }

  // An interconnect within a bank is made the same size as the heaviest cable leaving the
  // terminals it joins, which is how the cranking and voltage-drop sizing reaches it.
  for (const id of interconnects) {
    const r = cableResults.get(id);
    const cable = net.cables.get(id);
    if (!r || !cable || r.manual || !r.csa) continue;
    const onTerminal = (w: Cable, end: Cable['from']) => (w.from.component === end.component && w.from.port === end.port) || (w.to.component === end.component && w.to.port === end.port);
    for (const other of project.cables) {
      if (interconnects.has(other.id) || (!onTerminal(other, cable.from) && !onTerminal(other, cable.to))) continue;
      const size = cableResults.get(other.id)?.csa;
      if (size && size > r.csa) r.csa = r.autoCsa = size;
    }
  }

  // Terminals drawn on top of each other look connected but are not unless a cable or stud link joins them.
  {
    const placed = comps.flatMap((c) => portPositions(c).map((pt) => ({ c, pt, x: c.x + pt.x, y: c.y + pt.y })));
    const joined = new Set(project.cables.flatMap((w) => [`${portKey(w.from.component, w.from.port)}|${portKey(w.to.component, w.to.port)}`, `${portKey(w.to.component, w.to.port)}|${portKey(w.from.component, w.from.port)}`]));
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        if (a.c.id === b.c.id || Math.abs(a.x - b.x) > 6 || Math.abs(a.y - b.y) > 6) continue;
        // Parts butted together meet on facing sides; the same side means one part lies on top of another.
        if (OPPOSITE_SIDE[a.pt.side] !== b.pt.side) continue;
        if (a.pt.kind !== b.pt.kind && a.pt.kind !== 'any' && b.pt.kind !== 'any') continue;
        if (joined.has(`${portKey(a.c.id, a.pt.id)}|${portKey(b.c.id, b.pt.id)}`)) continue;
        if (net.netOf.get(portKey(a.c.id, a.pt.id)) === net.netOf.get(portKey(b.c.id, b.pt.id))) continue;
        checks.push({
          id: `touching-${a.c.id}-${a.pt.id}-${b.c.id}-${b.pt.id}`,
          severity: 'warning',
          message: `${a.c.ref} ${a.c.params.name} [${a.pt.label || a.pt.id}] is drawn on ${b.c.ref} ${b.c.params.name} [${b.pt.label || b.pt.id}] but the two terminals are not connected. Drag from one terminal to the other to join them.`,
          componentIds: [a.c.id, b.c.id],
          cableIds: [],
          standard: 'general',
        });
      }
    }
  }

  // Batteries given the same bank id are treated as one paralleled bank. Say so when they are not wired that way.
  {
    const byBank = new Map<string, Component[]>();
    for (const b of comps.filter((c) => c.type === 'battery')) (byBank.get(bankOf(b)) ?? byBank.set(bankOf(b), []).get(bankOf(b))!).push(b);
    for (const [bankId, members] of byBank) {
      if (members.length < 2) continue;
      const joined = reachable(net, portKey(members[0].id, 'pos'));
      const apart = members.slice(1).filter((m) => !joined.has(portKey(m.id, 'pos')));
      if (apart.length) {
        checks.push({
          id: `bank-not-parallel-${bankId}`,
          severity: 'warning',
          message: `${[members[0], ...apart].map((m) => `${m.ref} ${m.params.name}`).join(' and ')} share the bank id "${bankId}" but their positives are not joined, so they are separate banks. They are being added together as one bank, which distorts the capacity and cable currents. Give each its own bank id in the battery settings.`,
          componentIds: [members[0].id, ...apart.map((m) => m.id)],
          cableIds: [],
          standard: 'general',
        });
      }
    }
  }

  // Final cable numbers and checks.
  for (const r of cableResults.values()) {
    const cable = net.cables.get(r.cableId)!;
    if (r.csa) {
      r.ampacityA = deratedAmpacity(r.csa, cable, rb);
      r.vdVolts = r.designCurrentA * cableResistance(cable.params.lengthM, r.csa, rb);
      r.utilisationPct = r.ampacityA > 0 ? (r.designCurrentA / r.ampacityA) * 100 : undefined;
      if (r.designCurrentA > r.ampacityA + 1e-9) {
        r.issues.push(`Design current ${r.designCurrentA.toFixed(1)} A exceeds derated capacity ${r.ampacityA.toFixed(0)} A.`);
        checks.push({
          id: `cable-overload-${r.cableId}`,
          severity: 'error',
          message: `Cable ${r.tag} (${r.fromRef} to ${r.toRef}): ${r.designCurrentA.toFixed(1)} A through ${r.csa} mm² rated ${r.ampacityA.toFixed(0)} A after derating.`,
          componentIds: [],
          cableIds: [r.cableId],
          standard: 'ISO10133',
        });
      }
      if (r.protectedBy && r.protectedBy.rating > r.ampacityA + 1e-9 && r.kind !== 'ac-PE' && r.kind !== 'bond') {
        r.issues.push(`Protected by ${r.protectedBy.rating} A device but rated ${r.ampacityA.toFixed(0)} A.`);
        checks.push({
          id: `cable-underprotected-${r.cableId}`,
          severity: 'error',
          message: `Cable ${r.tag} (${r.csa} mm², ${r.ampacityA.toFixed(0)} A derated) is protected by ${r.protectedBy.ref} rated ${r.protectedBy.rating} A. The device rating must not exceed the cable capacity.`,
          componentIds: [r.protectedBy.componentId],
          cableIds: [r.cableId],
          standard: 'ISO10133',
        });
      }
      const isPower = !['n2k', 'any'].includes(r.kind);
      if (isPower && r.csa < MIN_POWER_CSA) {
        checks.push({
          id: `cable-min-csa-${r.cableId}`,
          severity: 'warning',
          message: `Cable ${r.tag} is ${r.csa} mm². Fixed power wiring should be at least ${MIN_POWER_CSA} mm².`,
          componentIds: [],
          cableIds: [r.cableId],
          standard: 'ISO10133',
        });
      }
    } else if (!['n2k', 'any'].includes(r.kind) && !r.stud) {
      r.issues.push('No size assigned.');
    }
    if (r.kind === 'any') {
      checks.push({
        id: `cable-unassigned-${r.cableId}`,
        severity: 'warning',
        message: `Cable ${r.tag} (${r.fromRef} to ${r.toRef}) is not connected to any identifiable network, so it cannot be sized.`,
        componentIds: [],
        cableIds: [r.cableId],
        standard: 'general',
      });
    }
    if (!r.colourOk) {
      checks.push({
        id: `cable-colour-${r.cableId}`,
        severity: 'warning',
        message: `Cable ${r.tag} is coloured "${cable.params.colour}" but ${r.kind} conductors should be ${r.expectedColour}.`,
        componentIds: [],
        cableIds: [r.cableId],
        standard: r.kind.startsWith('ac') ? 'ISO13297' : 'ISO10133',
      });
    }
    if (r.lengthM <= 0 && !r.stud) {
      checks.push({
        id: `cable-length-${r.cableId}`,
        severity: 'warning',
        message: `Cable ${r.tag} has no length, so its voltage drop is zero. Enter the run length.`,
        componentIds: [],
        cableIds: [r.cableId],
        standard: 'general',
      });
    }
  }

  // ---- Blue Sea ST CLB circuit breaker blocks --------------------------------
  for (const blk of comps.filter((c) => c.type === 'clb-block')) {
    const info = clbBlock(blk.params);
    const circuits = blk.params.circuits ?? [];
    const title = `${blk.ref} Blue Sea ${blk.params.model ?? ''}`;
    const flag = (id: string, severity: Severity, message: string, cableIds: string[] = []) =>
      checks.push({ id: `clb-${id}-${blk.id}`, severity, message, componentIds: [blk.id], cableIds, standard: 'general' });
    /** Continuous load current leaving through a circuit's output terminal. */
    const outCables = (c: { id: string }) => project.cables.filter((w) => (w.from.component === blk.id && w.from.port === `out_${c.id}`) || (w.to.component === blk.id && w.to.port === `out_${c.id}`));
    const circuitA = (c: { id: string }) => outCables(c).reduce((sum, w) => sum + (cableResults.get(w.id)?.loadCurrentA ?? 0), 0);
    const wired = (port: string) => project.cables.some((w) => (w.from.component === blk.id && w.from.port === port) || (w.to.component === blk.id && w.to.port === port));

    circuits.forEach((c, i) => {
      if (c.rating > CLB_LIMITS.perCircuitA) flag(`rating-${c.id}`, 'error', `${title}: position ${i + 1} (${c.name}) has a ${c.rating} A breaker. The block is rated ${CLB_LIMITS.perCircuitA} A per circuit.`);
      if (outCables(c).length && !c.rating) flag(`empty-${c.id}`, 'error', `${title}: position ${i + 1} (${c.name}) is wired but has no breaker rating set.`);
    });
    if (info.independent) {
      for (const group of jumpedGroups(circuits)) {
        const numbers = group.map((c) => circuits.indexOf(c) + 1);
        const used = group.filter((c) => outCables(c).length);
        const fed = group.filter((c) => wired(`in_${c.id}`));
        if (used.length && !fed.length) {
          flag(`unfed-${group[0].id}`, 'error', `${title}: position${numbers.length > 1 ? 's' : ''} ${numbers.join(', ')} ${numbers.length > 1 ? 'are' : 'is'} in use but ${numbers.length > 1 ? 'none of their linked input terminals is' : 'its input terminal is not'} connected to a supply.`);
        }
        if (group.length > 1) {
          const amps = group.reduce((sum, c) => sum + circuitA(c), 0);
          if (amps > CLB_LIMITS.perJumpedGroupA + 1e-9) {
            flag(`group-${group[0].id}`, 'error', `${title}: linked positions ${numbers.join(', ')} carry ${amps.toFixed(1)} A between them. A jumped circuit group is rated ${CLB_LIMITS.perJumpedGroupA} A.`);
          }
          if (fed.length > 1) {
            flag(`double-fed-${group[0].id}`, 'warning', `${title}: linked positions ${numbers.join(', ')} have more than one input terminal wired, which parallels those supplies through the jumpers. Feed a linked group from one terminal.`);
          }
        }
      }
    } else {
      const total = circuits.reduce((sum, c) => sum + circuitA(c), 0);
      if (total > CLB_LIMITS.perBlockA + 1e-9) flag('block', 'error', `${title}: the circuits draw ${total.toFixed(1)} A in total. The block is rated ${CLB_LIMITS.perBlockA} A.`);
      if (circuits.some((c) => outCables(c).length) && !wired('feed')) flag('feed', 'error', `${title}: circuits are in use but the positive feed stud is not connected.`);
    }
    const overVoltage = loads.find((l) => l.kind === 'dc' && l.voltage > CLB_LIMITS.maxVoltage && (l.supplyPath ?? []).some((h) => !h.cableId && splitKey(h.from).component === blk.id));
    if (overVoltage) flag('voltage', 'error', `${title} is in a ${overVoltage.voltage} V circuit (${overVoltage.ref} ${overVoltage.name}). The block is rated ${CLB_LIMITS.maxVoltage} V DC.`);
  }

  // ---- Protection vs load current ----------------------------------------
  for (const load of loads) {
    if (!load.protection.length || load.currentA <= 0 || load.intermittent) continue;
    const nearest = load.protection[0];
    if (nearest.rating < load.currentA) {
      checks.push({
        id: `prot-under-${load.loadId}`,
        severity: 'error',
        message: `${load.ref} ${load.name} draws ${load.currentA.toFixed(1)} A but its protection ${nearest.ref} is rated ${nearest.rating} A.`,
        componentIds: [load.loadId, nearest.componentId],
        cableIds: [],
        standard: 'general',
      });
    } else if (nearest.rating < load.currentA * rb.protectionMarginFactor) {
      checks.push({
        id: `prot-margin-${load.loadId}`,
        severity: 'warning',
        message: `${load.ref} ${load.name}: protection ${nearest.ref} (${nearest.rating} A) is under ${rb.protectionMarginFactor}x the ${load.currentA.toFixed(1)} A continuous current and may trip in service.`,
        componentIds: [load.loadId, nearest.componentId],
        cableIds: [],
        standard: 'BMEA',
      });
    }
  }

  // ---- Battery specific checks --------------------------------------------
  const batteries = comps.filter((c) => c.type === 'battery');
  for (const bat of batteries) {
    // Every conductor leaving the positive terminal needs a protective device close to it.
    const posKey = portKey(bat.id, 'pos');
    const terminalCables = project.cables.filter((w) => (w.from.component === bat.id && w.from.port === 'pos') || (w.to.component === bat.id && w.to.port === 'pos'));
    let first: ReturnType<typeof trace> | undefined;
    for (const w of terminalCables) {
      const farKey = w.from.component === bat.id && w.from.port === 'pos' ? portKey(w.to.component, w.to.port) : portKey(w.from.component, w.from.port);
      const farComp = byId.get(splitKey(farKey).component);
      // Interconnects between batteries of the same bank are part of the bank, not a feeder.
      if (farComp && farComp.type === 'battery' && bankOf(farComp) === bankOf(bat)) continue;
      const isProt = (comp: Component) => ['fuse', 'terminal-fuse', 'terminal-fuse-block', 'breaker'].includes(comp.type);
      let hops: Hop[] = [{ from: posKey, to: farKey, cableId: w.id }];
      let device: Component | undefined = farComp && isProt(farComp) ? farComp : undefined;
      if (!device) {
        const onward = trace(net, farKey, (_k, comp) => comp.id !== bat.id && isProt(comp), {});
        if (onward) {
          hops = [...hops, ...onward.hops];
          device = byId.get(splitKey(onward.target).component);
        }
      }
      if (!device) continue;
      if (!first) first = { target: portKey(device.id, 'in'), hops };
      const len = cablesOn(hops).reduce((s, id) => s + (net.cables.get(id)?.params.lengthM ?? 0), 0);
      if (len > rb.maxUnprotectedBatteryM) {
        checks.push({
          id: `battery-unprotected-len-${bat.id}-${w.id}`,
          severity: 'warning',
          message: `${bat.ref} ${bat.params.name}: ${len.toFixed(2)} m of unprotected conductor between the positive terminal and ${device.ref}. Limit set to ${rb.maxUnprotectedBatteryM} m.`,
          componentIds: [bat.id],
          cableIds: cablesOn(hops),
          standard: 'ISO10133',
        });
      }
    }
    if (first) {
      const dev = byId.get(splitKey(first.target).component)!;
      if (bat.params.chemistry === 'lifepo4') {
        const sc = bat.params.shortCircuitA;
        const aic = dev.params.interruptA ?? 0;
        const highAic = dev.params.protectionType === 'Class T' || dev.params.protectionType === 'MRBF';
        if (sc ? aic < sc : !highAic) {
          checks.push({
            id: `lithium-fuse-${bat.id}`,
            severity: 'warning',
            message: `${bat.ref} is lithium. Main protection ${dev.ref} is ${dev.params.protectionType ?? 'unspecified'} with ${aic || 'unknown'} A interrupt rating; ${sc ? `the bank short-circuit current is ${sc} A` : 'enter the bank short-circuit current, and use a Class T or MRBF fuse with an interrupt rating above it'}.`,
            componentIds: [bat.id, dev.id],
            cableIds: [],
            standard: 'BMEA',
          });
        }
      }
    } else {
      // Only a feeder leaving the terminal needs a fuse; a battery whose positive
      // carries nothing but bank interconnects is protected through its siblings.
      const feeder = terminalCables.some((w) => {
        const farId = w.from.component === bat.id && w.from.port === 'pos' ? w.to.component : w.from.component;
        const far = byId.get(farId);
        if (far && far.type === 'battery' && bankOf(far) === bankOf(bat)) return false;
        // A conductor that only reaches a starter motor is a cranking conductor and is exempt.
        const reach = reachable(net, portKey(farId, w.from.component === bat.id ? w.to.port : w.from.port));
        const others = [...reach].some((k) => {
          const comp = byId.get(splitKey(k).component);
          return comp && comp.id !== bat.id && comp.type !== 'starter' && comp.type !== 'battery-switch' && comp.type !== 'remote-isolator' && !isSelector(comp.type) && comp.type !== 'junction' && comp.type !== 'terminal-block';
        });
        return others;
      });
      if (feeder) {
        checks.push({
          id: `battery-no-fuse-${bat.id}`,
          severity: 'error',
          message: `${bat.ref} ${bat.params.name}: no fuse or breaker on the positive conductor.`,
          componentIds: [bat.id],
          cableIds: [],
          standard: 'ISO10133',
        });
      }
    }
  }

  // ---- DC-DC converter isolation ------------------------------------------------
  for (const conv of comps.filter((c) => c.type === 'dcdc')) {
    const isolated = conv.params.isolated !== false;
    const outNegWired = project.cables.some((w) => (w.from.component === conv.id && w.from.port === 'neg') || (w.to.component === conv.id && w.to.port === 'neg'));
    const inNegWired = project.cables.some((w) => (w.from.component === conv.id && w.from.port === 'inneg') || (w.to.component === conv.id && w.to.port === 'inneg'));
    if (!isolated && inNegWired && outNegWired) {
      // Is there any negative path between input and output other than through the converter itself?
      const external = trace(net, portKey(conv.id, 'inneg'), (_k, comp, p) => comp.id === conv.id && p.id === 'neg', { avoidComponents: new Set([conv.id]) });
      if (!external) {
        checks.push({
          id: `dcdc-common-neg-${conv.id}`,
          severity: 'warning',
          message: `${conv.ref} ${conv.params.name} is non-isolated and is the only negative link between its input and output systems. Output return current flows through the converter's common negative; bond the two negatives externally with a sized conductor or use an isolated unit.`,
          componentIds: [conv.id],
          cableIds: [],
          standard: 'BMEA',
        });
      }
    }
    if (isolated && inNegWired && !outNegWired) {
      checks.push({
        id: `dcdc-floating-out-${conv.id}`,
        severity: 'error',
        message: `${conv.ref} ${conv.params.name} is isolated but its output negative is not wired. An isolated converter's output has no return path without it.`,
        componentIds: [conv.id],
        cableIds: [],
        standard: 'general',
      });
    }
  }

  // ---- Battery selector switches ---------------------------------------------
  for (const sw of comps.filter((c) => isSelector(c.type))) {
    const pos = sw.params.position ?? (sw.type === 'battery-selector' ? 'both' : '1');
    const bat = (port: string) => {
      const t = trace(net, portKey(sw.id, port), (_k, comp, p) => comp.type === 'battery' && p.id === 'pos', { avoidComponents: new Set([sw.id]) });
      return t ? byId.get(splitKey(t.target).component) : undefined;
    };
    const b1 = bat('in1');
    const b2 = bat('in2');
    if (pos === 'both' && b1 && b2) {
      const v1 = b1.params.voltage ?? 12;
      const v2 = b2.params.voltage ?? 12;
      if (Math.abs(v1 - v2) > 0.5) {
        checks.push({
          id: `selector-voltage-${sw.id}`,
          severity: 'error',
          message: `${sw.ref} ${sw.params.name} in BOTH parallels ${b1.ref} (${v1} V) with ${b2.ref} (${v2} V).`,
          componentIds: [sw.id, b1.id, b2.id],
          cableIds: [],
          standard: 'general',
        });
      } else if (b1.params.chemistry !== b2.params.chemistry) {
        checks.push({
          id: `selector-chemistry-${sw.id}`,
          severity: 'warning',
          message: `${sw.ref} ${sw.params.name} in BOTH parallels a ${b1.params.chemistry} bank with a ${b2.params.chemistry} bank. Mixed chemistries should not be left paralleled.`,
          componentIds: [sw.id, b1.id, b2.id],
          cableIds: [],
          standard: 'BMEA',
        });
      }
    }
    if (pos === 'off') {
      checks.push({
        id: `selector-off-${sw.id}`,
        severity: 'info',
        message: `${sw.ref} ${sw.params.name} is set to OFF, so nothing downstream of it is supplied in this analysis.`,
        componentIds: [sw.id],
        cableIds: [],
        standard: 'general',
      });
    }
  }

  // ---- Remote battery isolators ----------------------------------------------
  for (const sw of comps.filter((c) => c.type === 'remote-isolator')) {
    const p = sw.params;
    if (p.manualOverride === false) {
      checks.push({
        id: `remote-manual-${sw.id}`,
        severity: 'warning',
        message: `${sw.ref} ${p.name} cannot be operated by hand. A remotely controlled battery disconnect switch should also permit safe manual operation at the switch.`,
        componentIds: [sw.id],
        cableIds: [],
        standard: 'ISO13297',
      });
    }
    // A contactor held closed by its coil is a continuous drain on the battery it switches.
    const hold = p.latching === false ? (p.holdCurrentA ?? 0) : 0;
    if (p.latching === false && hold <= 0) {
      checks.push({
        id: `remote-hold-${sw.id}`,
        severity: 'info',
        message: `${sw.ref} ${p.name} is a non-latching type but has no coil holding current entered, so its drain is not in the energy budget.`,
        componentIds: [sw.id],
        cableIds: [],
        standard: 'general',
      });
    }
    const isBatPos = (_k: string, comp: Component, port: { id: string }) => comp.type === 'battery' && port.id === 'pos';
    const pulse = p.latching !== false;
    const supplyPort = controlPort(sw);
    const ctrl = isWired(sw.id, supplyPort);
    const gnd = isWired(sw.id, 'gnd');
    const label = `${sw.ref} ${p.name}`;
    const supplyMin = p.supplyFuseMinA ?? 10;
    const switchMin = p.switchFuseMinA ?? 2;
    const missing = [
      !ctrl ? (pulse ? 'the +24H supply' : 'the coil wire') : '',
      pulse && !isWired(sw.id, 'open') ? 'the OPEN input' : '',
      pulse && !isWired(sw.id, 'close') ? 'the CLOSE input' : '',
      !gnd ? 'the ground' : '',
    ].filter(Boolean);
    if (missing.length) {
      checks.push({
        id: `remote-control-${sw.id}`,
        severity: 'warning',
        message: pulse
          ? `${label}: ${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} not connected. Wire battery positive through a fuse (${supplyMin} A minimum) to +24H; battery positive through its own fuse (${switchMin} A minimum) to the common of a momentary (ON)-OFF-(ON) switch; the two switch contacts to OPEN and CLOSE; and GND to battery negative. Neither fuse is inside the isolator.`
          : `${label}: ${missing.join(' and ')} ${missing.length > 1 ? 'are' : 'is'} not connected. Feed the control switch from a fused positive, wire the switch to COIL+, and GND to battery negative.`,
        componentIds: [sw.id],
        cableIds: [],
        standard: 'general',
      });
    }
    /** Does this path run through the isolator's own main contacts? */
    const viaOwnContacts = (hops: Hop[] | undefined) =>
      (hops ?? []).some((h) => {
        if (h.cableId) return false;
        const a = splitKey(h.from);
        const b = splitKey(h.to);
        return a.component === sw.id && b.component === sw.id && [a.port, b.port].sort().join() === 'in,out';
      });
    const smallest = (list: ProtectionOnPath[]) => (list.length ? list.reduce((a, b) => (a.rating <= b.rating ? a : b)) : undefined);
    // The control supply must not come through the isolator's own contacts.
    const controlPath = ctrl ? trace(net, portKey(sw.id, supplyPort), isBatPos) : undefined;
    const closePath = pulse ? signalPaths.get(`${sw.id}:close`) : undefined;
    if (viaOwnContacts(controlPath?.hops) || viaOwnContacts(closePath?.hops)) {
      checks.push({
        id: `remote-control-source-${sw.id}`,
        severity: 'warning',
        message: `${label}: the control supply is taken from the switched side of the isolator. Once it opens it loses its own control supply and cannot be closed again remotely. Take the control supplies from the battery side.`,
        componentIds: [sw.id],
        cableIds: [],
        standard: 'general',
      });
    }
    if (pulse) {
      // Nothing in the control wiring is fused inside the unit, so each supply needs a fuse of at least the maker's minimum.
      if (controlPath) {
        const fuse = smallest(protectionOnPath(net, controlPath.hops));
        if (!fuse || fuse.rating < supplyMin) {
          checks.push({
            id: `remote-supply-fuse-${sw.id}`,
            severity: 'warning',
            message: fuse
              ? `${label}: the +24H supply is protected by ${fuse.ref} at ${fuse.rating} A, below the ${supplyMin} A minimum for this isolator. It may blow when the switch operates.`
              : `${label}: the +24H supply has no fuse. The isolator has none inside; fit one of at least ${supplyMin} A at the battery end.`,
            componentIds: [sw.id],
            cableIds: cablesOn(controlPath.hops),
            standard: 'general',
          });
        }
      }
      const switchTypes = new Set<string>();
      for (const port of ['open', 'close'] as const) {
        const name = port.toUpperCase();
        const path = signalPaths.get(`${sw.id}:${port}`);
        if (path === undefined) continue; // not wired; reported above
        if (path === null) {
          checks.push({
            id: `remote-signal-${port}-${sw.id}`,
            severity: 'warning',
            message: `${label}: the ${name} input is wired but has no path to battery positive in any switch position. It needs a fused positive through one contact of the control switch.`,
            componentIds: [sw.id],
            cableIds: [],
            standard: 'general',
          });
          continue;
        }
        const switches = path.hops.filter((h) => !h.cableId).map((h) => byId.get(splitKey(h.from).component)).filter((c): c is Component => c?.type === 'control-switch');
        for (const c of switches) switchTypes.add(c.params.switchAction === 'centre-off' ? 'momentary' : 'maintained');
        const fuse = smallest(path.protection);
        const problem = !switches.length
          ? `is connected to battery positive with no switch in the way, so it is driven all the time. It takes a pulse from one contact of a momentary switch`
          : !fuse
            ? `has no fuse in its supply. The isolator has none inside; fit one of at least ${switchMin} A where the control switch supply leaves the battery`
            : fuse.rating < switchMin
              ? `is protected by ${fuse.ref} at ${fuse.rating} A, below the ${switchMin} A minimum for the control switch supply`
              : '';
        if (problem) {
          checks.push({
            id: `remote-signal-${port}-${sw.id}`,
            severity: 'warning',
            message: `${label}: the ${name} input ${problem}.`,
            componentIds: [sw.id],
            cableIds: cablesOn(path.hops),
            standard: 'general',
          });
        }
      }
      if (switchTypes.has('maintained')) {
        checks.push({
          id: `remote-switch-type-${sw.id}`,
          severity: 'warning',
          message: `${label} is pulse operated: OPEN and CLOSE take a brief pulse from a momentary centre-off switch, (ON)-OFF-(ON). The switch drawn is a maintained changeover, which holds one input live all the time. Blue Sea state that the ML-RBS ignores its remote inputs for about 10 seconds after one has been held for 5 seconds. Set the switch's action to centre-off momentary, or use an isolator made for a maintained switch.`,
          componentIds: [sw.id],
          cableIds: [],
          standard: 'general',
        });
      }
    }
    if (hold > 0 && p.closed !== false && !ctrl && !gnd) {
      const isBat = isBatPos;
      const t = trace(net, portKey(sw.id, 'in'), isBat, { avoidComponents: new Set([sw.id]) }) ?? trace(net, portKey(sw.id, 'out'), isBat, { avoidComponents: new Set([sw.id]) });
      const bat = t ? byId.get(splitKey(t.target).component) : undefined;
      if (bat) {
        const voltage = bat.params.voltage ?? 12;
        loads.push({
          loadId: sw.id,
          ref: sw.ref,
          name: `${p.name} (coil)`,
          kind: 'dc',
          voltage,
          currentA: hold,
          watts: hold * voltage,
          hoursPerDay: 24,
          dutyCycle: 1,
          dailyWh: hold * voltage * 24,
          critical: false,
          category: 'other',
          sourceId: bat.id,
          sourceRef: bat.ref,
          bankId: bat.params.bankId ?? bat.id,
          protection: [],
          vdLimitPct: rb.dcGeneralVdPct,
          issues: [],
        });
      }
    }
  }

  // ---- Bank analysis ------------------------------------------------------
  const bankMap = new Map<string, BankAnalysis>();
  for (const bat of batteries) {
    const id = bat.params.bankId ?? bat.id;
    const capacity = (bat.params.capacityAh ?? 0) * (bat.params.parallelCount ?? 1);
    const existing = bankMap.get(id);
    if (existing) {
      existing.batteryIds.push(bat.id);
      existing.capacityAh += capacity;
    } else {
      bankMap.set(id, {
        bankId: id,
        name: bat.params.name,
        batteryIds: [bat.id],
        voltage: bat.params.voltage ?? 12,
        chemistry: bat.params.chemistry ?? 'agm',
        capacityAh: capacity,
        usableAh: 0,
        dailyAh: 0,
        averageLoadA: 0,
        peakLoadA: 0,
        autonomyDays: 0,
        peakRuntimeHours: Infinity,
        chargeSources: chargeSourcesOfBank.get(id) ?? [],
        chargeHoursMissing: false,
        chargeCurrentA: chargeIntoBank.get(id) ?? 0,
        chargerCurrentA: chargerIntoBank.get(id) ?? 0,
        chargeRateC: 0,
        loads: [],
      });
    }
  }
  // Energy delivered through inverters and converters is charged to the bank feeding them.
  const inverterEnergy = new Map<string, number>();
  for (const l of loads) if (l.viaInverter) inverterEnergy.set(l.viaInverter, (inverterEnergy.get(l.viaInverter) ?? 0) + l.dailyWh / INVERTER_EFFICIENCY);
  const converterEnergy = new Map<string, number>();
  for (const l of loads) if (l.viaConverter) converterEnergy.set(l.viaConverter, (converterEnergy.get(l.viaConverter) ?? 0) + l.dailyWh / DCDC_EFFICIENCY);
  for (const l of loads) {
    if (l.kind !== 'dc' || !l.bankId) continue;
    const bank = bankMap.get(l.bankId);
    if (!bank) continue;
    const extraWh = (inverterEnergy.get(l.loadId) ?? 0) + (converterEnergy.get(l.loadId) ?? 0);
    if (extraWh) l.dailyWh += extraWh;
    bank.loads.push(l);
    bank.dailyAh += l.dailyWh / bank.voltage;
    if (!l.intermittent) bank.peakLoadA += l.currentA;
  }
  for (const bank of bankMap.values()) checks.push(...bankFindings(bank, rb));

  // ---- AC source analysis and shore power checks --------------------------
  const acSources: AcSourceAnalysis[] = [];
  for (const src of comps.filter((c) => AC_SOURCE_TYPES.has(c.type))) {
    const fed = loads.filter((l) => l.kind === 'ac' && l.sourceId === src.id);
    const ratedA =
      src.type === 'shore-inlet' ? (src.params.ratedA ?? 16) : (src.params.ratedW ?? 0) / 230;
    const connectedA = fed.reduce((s, l) => s + l.currentA, 0);
    acSources.push({
      sourceId: src.id,
      ref: src.ref,
      name: src.params.name,
      type: src.type,
      ratedA,
      connectedW: fed.reduce((s, l) => s + l.watts, 0),
      connectedA,
      utilisationPct: ratedA > 0 ? (connectedA / ratedA) * 100 : 0,
      loads: fed,
    });
    if (ratedA > 0 && connectedA > ratedA) {
      checks.push({
        id: `ac-source-overload-${src.id}`,
        severity: 'info',
        message: `${src.ref} ${src.params.name}: connected load ${connectedA.toFixed(1)} A exceeds the ${ratedA.toFixed(0)} A rating. Acceptable only if diversity is justified.`,
        componentIds: [src.id],
        cableIds: [],
        standard: 'ISO13297',
      });
    }
    if ((src.type === 'inverter' || src.type === 'inverter-charger' || src.type === 'generator') && fed.length && src.params.neutralEarthLink === false) {
      checks.push({
        id: `ac-ne-link-${src.id}`,
        severity: 'warning',
        message: `${src.ref} ${src.params.name} supplies AC loads but has no neutral-to-earth link. The neutral must be connected to earth at the source when it supplies the vessel so that RCDs operate.`,
        componentIds: [src.id],
        cableIds: [],
        standard: 'ISO13297',
      });
    }
    if (src.type === 'shore-inlet') {
      const rcdOk = fed.length === 0 || fed.every((l) => l.protection.some((p) => byId.get(p.componentId)?.type === 'rcd' && (byId.get(p.componentId)?.params.sensitivityMa ?? 999) <= 30));
      if (!rcdOk) {
        checks.push({
          id: `shore-rcd-${src.id}`,
          severity: 'error',
          message: `${src.ref} ${src.params.name}: not every circuit fed from shore power passes through a 30 mA RCD.`,
          componentIds: [src.id],
          cableIds: [],
          standard: 'ISO13297',
        });
      }
      const twoPole = trace(net, portKey(src.id, 'L'), (_k, comp) => comp.type === 'rcd' || comp.type === 'ac-breaker-2p');
      if (fed.length && !twoPole) {
        checks.push({
          id: `shore-2p-${src.id}`,
          severity: 'error',
          message: `${src.ref} ${src.params.name}: no double-pole main disconnect or RCD downstream of the inlet.`,
          componentIds: [src.id],
          cableIds: [],
          standard: 'ISO13297',
        });
      } else if (twoPole) {
        const len = cablesOn(twoPole.hops).reduce((s, id) => s + (net.cables.get(id)?.params.lengthM ?? 0), 0);
        if (len > 0.5) {
          checks.push({
            id: `shore-main-distance-${src.id}`,
            severity: 'warning',
            message: `${src.ref}: ${len.toFixed(1)} m of cable between the inlet and the main breaker. The main disconnect should be as close as practicable to the inlet.`,
            componentIds: [src.id],
            cableIds: cablesOn(twoPole.hops),
            standard: 'ISO13297',
          });
        }
      }
      if (rb.requireGalvanicIsolation) {
        const viaIsolator = trace(net, portKey(src.id, 'PE'), (_k, comp) => comp.type === 'galvanic-isolator');
        const viaTransformer = trace(net, portKey(src.id, 'L'), (_k, comp) => comp.type === 'isolation-transformer');
        if (!viaIsolator && !viaTransformer) {
          checks.push({
            id: `shore-galvanic-${src.id}`,
            severity: 'warning',
            message: `${src.ref} ${src.params.name}: no galvanic isolator on the shore earth and no isolation transformer. Shore earth will be tied to the vessel bonding system.`,
            componentIds: [src.id],
            cableIds: [],
            standard: 'BMEA',
          });
        }
      }
    }
  }

  // ---- Bonding --------------------------------------------------------------
  const bondNodes = comps.filter((c) => c.type === 'underwater-metal' || c.type === 'anode');
  for (const m of bondNodes) {
    const bonded = trace(net, portKey(m.id, 'bond'), (_k, comp) => comp.id !== m.id && (comp.type === 'bonding-bus' || comp.type === 'earth-plate' || comp.type === 'anode' || comp.type === 'underwater-metal'));
    if (!bonded) {
      checks.push({
        id: `bond-${m.id}`,
        severity: 'warning',
        message: `${m.ref} ${m.params.name} is not connected to the bonding system.`,
        componentIds: [m.id],
        cableIds: [],
        standard: 'BMEA',
      });
    }
  }
  if (comps.some((c) => c.type === 'underwater-metal') && !comps.some((c) => c.type === 'anode')) {
    checks.push({
      id: 'bond-no-anode',
      severity: 'warning',
      message: 'Underwater metals are bonded but no sacrificial anode is in the design.',
      componentIds: comps.filter((c) => c.type === 'underwater-metal').map((c) => c.id),
      cableIds: [],
      standard: 'BMEA',
    });
  }

  // ---- NMEA 2000 --------------------------------------------------------------
  for (const bb of comps.filter((c) => c.type === 'n2k-backbone')) {
    const power = trace(net, portKey(bb.id, 'term1'), (_k, comp) => comp.type === 'n2k-power');
    const devices = comps.filter((c) => c.type === 'n2k-device' && trace(net, portKey(c.id, 'n2k'), (_k, comp) => comp.id === bb.id));
    const drawA = devices.reduce((s, d) => s + (d.params.amps ?? 0), 0);
    if (!power) {
      checks.push({
        id: `n2k-power-${bb.id}`,
        severity: 'warning',
        message: `${bb.ref} ${bb.params.name} has no power insertion point.`,
        componentIds: [bb.id],
        cableIds: [],
        standard: 'general',
      });
    } else if (drawA > 3) {
      checks.push({
        id: `n2k-load-${bb.id}`,
        severity: 'warning',
        message: `${bb.ref}: network load ${drawA.toFixed(2)} A exceeds the 3 A limit of a standard backbone power tap.`,
        componentIds: [bb.id],
        cableIds: [],
        standard: 'general',
      });
    }
    const termConnected = ['term1', 'term2'].filter((p) => project.cables.some((c) => (c.from.component === bb.id && c.from.port === p) || (c.to.component === bb.id && c.to.port === p)));
    if (termConnected.length) {
      checks.push({
        id: `n2k-term-${bb.id}`,
        severity: 'info',
        message: `${bb.ref}: backbone end ports are cabled. Each end must still carry a 120 ohm terminator.`,
        componentIds: [bb.id],
        cableIds: [],
        standard: 'general',
      });
    }
  }

  // ---- MCA coded vessel reminders ---------------------------------------------
  if (rb.standards.includes('MCA')) {
    if (!loads.some((l) => l.category === 'bilge')) {
      checks.push({
        id: 'mca-bilge',
        severity: 'warning',
        message: 'MCA coded vessel: no bilge pump circuit in the design. The code requires bilge pumping and alarm arrangements.',
        componentIds: [],
        cableIds: [],
        standard: 'MCA',
      });
    }
    if (!loads.some((l) => l.category === 'navigation' && l.critical)) {
      checks.push({
        id: 'mca-nav',
        severity: 'warning',
        message: 'MCA coded vessel: no navigation light circuit flagged as critical.',
        componentIds: [],
        cableIds: [],
        standard: 'MCA',
      });
    }
    if (batteries.length < 2) {
      checks.push({
        id: 'mca-two-banks',
        severity: 'info',
        message: 'MCA coded vessel: a separate engine start battery or an alternative means of starting is normally required.',
        componentIds: batteries.map((b) => b.id),
        cableIds: [],
        standard: 'MCA',
      });
    }
  }

  // ---- Workboat Code Edition 3 -----------------------------------------------------
  if (rb.standards.includes('WB3')) checks.push(...workboatCode3Checks(project, net, loads, [...bankMap.values()]));

  const order: Record<Severity, number> = { error: 0, warning: 1, info: 2 };
  checks.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    network: net,
    loads,
    cables: [...cableResults.values()],
    banks: [...bankMap.values()],
    acSources,
    checks,
  };
}
