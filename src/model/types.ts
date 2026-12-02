/**
 * Core data model for a marine electrical design.
 *
 * A project is a graph: components (nodes) with typed ports, joined by cables
 * (edges). Everything else - the schematic, the point-to-point wiring view,
 * the load analysis, cable sizing and the rule checks - is derived from it.
 */

/** The electrical network a port or cable belongs to. */
export type NetKind =
  | 'dc+' // DC positive
  | 'dc-' // DC negative
  | 'ac-L' // AC line
  | 'ac-N' // AC neutral
  | 'ac-PE' // AC protective earth
  | 'bond' // Bonding / cathodic protection
  | 'n2k' // NMEA 2000 backbone / drop
  | 'pv+' // Solar array positive (pre-controller)
  | 'pv-' // Solar array negative (pre-controller)
  | 'any'; // Protection and switching devices inherit the network they are wired into

export type Side = 'left' | 'right' | 'top' | 'bottom';

export interface PortDef {
  id: string;
  label: string;
  kind: NetKind;
  side: Side;
  /** Ports sharing a group are internally connected (e.g. busbar studs, breaker in/out). */
  group?: string;
}

export type ComponentCategory =
  | 'dc-source'
  | 'dc-distribution'
  | 'dc-load'
  | 'ac-source'
  | 'ac-distribution'
  | 'ac-load'
  | 'bonding'
  | 'data'
  | 'general';

export type ComponentType =
  | 'battery'
  | 'alternator'
  | 'solar-array'
  | 'mppt'
  | 'dcdc'
  | 'split-charge-relay'
  | 'charger'
  | 'inverter'
  | 'inverter-charger'
  | 'battery-switch'
  | 'remote-isolator'
  | 'battery-selector'
  | 'battery-selector-12'
  | 'fuse'
  | 'terminal-fuse'
  | 'terminal-fuse-block'
  | 'breaker'
  | 'busbar'
  | 'dc-panel'
  | 'clb-block'
  | 'shunt'
  | 'dc-load'
  | 'starter'
  | 'shore-inlet'
  | 'galvanic-isolator'
  | 'isolation-transformer'
  | 'generator'
  | 'rcd'
  | 'ac-breaker-2p'
  | 'transfer-switch'
  | 'ac-panel'
  | 'ac-load'
  | 'ac-socket'
  | 'earth-plate'
  | 'bonding-bus'
  | 'anode'
  | 'underwater-metal'
  | 'n2k-backbone'
  | 'n2k-device'
  | 'n2k-power'
  | 'control-switch'
  | 'terminal-block'
  | 'junction';

export type BatteryChemistry = 'flooded' | 'agm' | 'gel' | 'lifepo4';
export type ProtectionType = 'ANL' | 'MEGA' | 'MIDI' | 'MRBF' | 'Class T' | 'blade' | 'glass' | 'MCB' | 'MRCB' | 'thermal';
export type LoadCategory =
  | 'navigation'
  | 'bilge'
  | 'communications'
  | 'electronics'
  | 'lighting'
  | 'refrigeration'
  | 'pumps'
  | 'engine'
  | 'domestic'
  | 'hvac'
  | 'galley'
  | 'other';

export interface PanelCircuit {
  id: string;
  name: string;
  /** Breaker or fuse rating, amps */
  rating: number;
  /** Independent-source blocks: a jumper joins this circuit's input terminal to the next one's */
  linkNext?: boolean;
}

/** Per-component parameters; only the fields relevant to the component type are used. */
export interface ComponentParams {
  name: string;
  /** Nominal voltage for DC devices (12/24/48) or AC (230) */
  voltage?: number;
  /** Battery */
  capacityAh?: number;
  chemistry?: BatteryChemistry;
  bankId?: string;
  /** Batteries in parallel making up the bank */
  parallelCount?: number;
  maxDischargeA?: number;
  shortCircuitA?: number;
  /** Rated current output of a source or converter */
  ratedA?: number;
  /** Rated power in watts (inverter, generator, solar array) */
  ratedW?: number;
  /** Charger current for inverter/chargers */
  chargerA?: number;
  /** Converter input voltage */
  inputVoltage?: number;
  /** Protection */
  protectionType?: ProtectionType;
  rating?: number;
  interruptA?: number;
  /** RCD sensitivity in mA */
  sensitivityMa?: number;
  /** Poles for AC breakers */
  poles?: number;
  /** Busbar / terminal block */
  netKind?: NetKind;
  portCount?: number;
  /** Panels */
  circuits?: PanelCircuit[];
  /** Loads */
  watts?: number;
  amps?: number;
  hoursPerDay?: number;
  dutyCycle?: number;
  critical?: boolean;
  category?: LoadCategory;
  powerFactor?: number;
  /** Switch state, used when tracing circuits */
  closed?: boolean;
  /** Remote isolator: latching (motorised or magnetic latch) rather than a continuously energised contactor */
  latching?: boolean;
  /** Remote isolator: coil holding current while closed, amps (non-latching types) */
  holdCurrentA?: number;
  /** Remote isolator: can be operated by hand at the switch */
  manualOverride?: boolean;
  /** Remote isolator, pulse operated: smallest fuse the maker allows on the 24 hour supply, amps */
  supplyFuseMinA?: number;
  /** Remote isolator, pulse operated: smallest fuse the maker allows on the control switch supply, amps */
  switchFuseMinA?: number;
  /** Control switch: maintained changeover, or momentary with a centre-off rest position */
  switchAction?: 'changeover' | 'centre-off';
  /** @deprecated Earlier drawings modelled an internal fuse on a switch supply output. No longer used. */
  controlFuseA?: number;
  /** Remote isolator: where the control switch is */
  controlFrom?: string;
  /** Split charge relay: voltage sensitive, or switched by an ignition / D+ signal */
  relayType?: 'vsr' | 'ignition';
  /** Split charge relay: senses both sides, so a charge source on either side closes it */
  dualSense?: boolean;
  /** Manufacturer part number where the component models a specific product */
  model?: string;
  /** Selector switch position: off, 1, 2 or both */
  position?: 'off' | '1' | '2' | 'both';
  /** Neutral-earth link present (inverters, generators, isolation transformers) */
  neutralEarthLink?: boolean;
  /** DC-DC converter: galvanically isolated (separate input and output negatives) */
  isolated?: boolean;
  /** Free text */
  notes?: string;
  location?: string;
}

export interface Component {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  params: ComponentParams;
  /** Reference designator, e.g. B1, F3, CB12 */
  ref: string;
  /** Clockwise rotation of the symbol on the schematic, degrees */
  rotation?: 0 | 90 | 180 | 270;
}

export type InsulationTemp = 70 | 85 | 90 | 105;

export interface CableParams {
  /** Cable number / tag shown on the schematic and cable schedule */
  tag: string;
  lengthM: number;
  /** Conductor cross-section in mm². Undefined means "size automatically". */
  csa?: number;
  colour?: string;
  insulationTemp: InsulationTemp;
  inEngineSpace: boolean;
  /** Number of current-carrying conductors bundled with this one (including itself) */
  bundleCount: number;
  ambientC: number;
  /** Override the network kind inferred from the ports */
  kindOverride?: NetKind;
  notes?: string;
}

export interface Cable {
  id: string;
  from: { component: string; port: string };
  to: { component: string; port: string };
  params: CableParams;
}

export type StandardId = 'ISO13297' | 'ISO10133' | 'BMEA' | 'MCA' | 'WB3' | 'CLASS' | 'BS7671';

export type VesselUse = 'leisure' | 'commercial' | 'workboat' | 'classed';

export interface RulebookSettings {
  standards: StandardId[];
  vesselUse: VesselUse;
  /** Maximum voltage drop for critical DC circuits, percent */
  dcCriticalVdPct: number;
  /** Maximum voltage drop for other DC circuits, percent */
  dcGeneralVdPct: number;
  /** Maximum voltage drop for AC circuits, percent */
  acVdPct: number;
  /** Max unprotected length between battery terminal and first overcurrent device, metres */
  maxUnprotectedBatteryM: number;
  /** Protection must be at least this multiple of the continuous circuit current */
  protectionMarginFactor: number;
  /** Engine space derating factor applied to cable capacity */
  engineSpaceDerate: number;
  /** Design depth of discharge by chemistry */
  dodByChemistry: Record<BatteryChemistry, number>;
  /** Copper resistivity used for voltage drop, ohm·mm²/m */
  copperResistivity: number;
  /** Require a galvanic isolator or isolation transformer on shore power */
  requireGalvanicIsolation: boolean;
  /** Days of autonomy the house bank should provide */
  autonomyDays: number;
  /** Maximum voltage drop for engine cranking circuits, percent (sized on drop, not continuous rating) */
  starterVdPct?: number;
  /** Insulation temperature rating given to new DC cables */
  defaultInsulationDc?: InsulationTemp;
  /** Insulation temperature rating given to new AC cables */
  defaultInsulationAc?: InsulationTemp;
}

export interface VesselInfo {
  name: string;
  type: string;
  loaM?: number;
  builder?: string;
  hullNumber?: string;
  designer?: string;
  drawingNumber?: string;
  revision?: string;
  /** MCA area category of operation, 0 (unrestricted) to 6 */
  areaCategory?: number;
  /** Number of propulsion engines */
  engineCount?: number;
  propulsion?: 'outboard' | 'inboard' | 'sterndrive' | 'electric' | 'sail' | 'other';
  /** Appendices or annexes of the code the vessel is certified under, free text */
  codeAppendices?: string;
  hullForm?: 'rib' | 'inflatable' | 'buoyant-collar' | 'open' | 'decked';
  /** Operates outside the hours of daylight */
  nightOperation?: boolean;
  /** Certificate carries the "Area Category 3 Restricted" endorsement (Workboat Code Ed. 3, Appendix 1) */
  cat3Restricted?: boolean;
  /** Has enclosed accommodation or working spaces */
  enclosedSpaces?: boolean;
}

export interface ChecklistEntry {
  done?: boolean;
  note?: string;
}

export interface Project {
  id: string;
  schemaVersion: 1;
  name: string;
  createdAt: string;
  updatedAt: string;
  vessel: VesselInfo;
  rulebook: RulebookSettings;
  components: Component[];
  cables: Cable[];
  /** Ticks and notes against code checklist items, keyed by item id */
  checklist?: Record<string, ChecklistEntry>;
}
