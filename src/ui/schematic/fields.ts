import type { ComponentParams, ComponentType, NetKind } from '../../model/types';

export interface FieldSpec {
  key: keyof ComponentParams;
  label: string;
  type: 'number' | 'text' | 'select' | 'checkbox' | 'textarea';
  options?: { value: string | number; label: string }[];
  step?: number;
  min?: number;
  max?: number;
  /** Shown only when this returns true for the component's settings */
  visible?: (params: ComponentParams) => boolean;
  unit?: string;
  hint?: string;
}

const voltage: FieldSpec = {
  key: 'voltage',
  label: 'Nominal voltage',
  type: 'select',
  unit: 'V',
  options: [12, 24, 36, 48].map((v) => ({ value: v, label: `${v} V` })),
};
const ratedA: FieldSpec = { key: 'ratedA', label: 'Rated current', type: 'number', unit: 'A' };
/** Running time of a charging source, for the daily balance of the bank it charges. */
const runHours = (hint: string): FieldSpec => ({ key: 'hoursPerDay', label: 'Running hours per day', type: 'number', unit: 'h', step: 0.5, min: 0, max: 24, hint: `${hint} Leave blank to keep it out of the daily balance.` });
const ratedW: FieldSpec = { key: 'ratedW', label: 'Rated power', type: 'number', unit: 'W' };
const protection: FieldSpec[] = [
  { key: 'rating', label: 'Rating', type: 'number', unit: 'A' },
  {
    key: 'protectionType',
    label: 'Type',
    type: 'select',
    options: ['ANL', 'MEGA', 'MIDI', 'MRBF', 'Class T', 'blade', 'glass', 'MCB', 'MRCB', 'thermal'].map((v) => ({ value: v, label: v })),
  },
  { key: 'interruptA', label: 'Interrupt rating', type: 'number', unit: 'A', hint: 'AIC. Lithium banks need a high-AIC fuse such as Class T.' },
];
const loadCommon: FieldSpec[] = [
  { key: 'watts', label: 'Power', type: 'number', unit: 'W', hint: 'Leave amps at 0 to use watts.' },
  { key: 'amps', label: 'Current (overrides watts)', type: 'number', unit: 'A', step: 0.1 },
  { key: 'hoursPerDay', label: 'Hours per day', type: 'number', unit: 'h', step: 0.1, min: 0, max: 24 },
  { key: 'dutyCycle', label: 'Duty cycle', type: 'number', step: 0.05, min: 0, max: 1, hint: 'A fraction, not a percentage: 1 = runs continuously while on; 0.4 = compressor style cycling.' },
  {
    key: 'category',
    label: 'Category',
    type: 'select',
    options: ['navigation', 'bilge', 'communications', 'electronics', 'lighting', 'refrigeration', 'pumps', 'engine', 'domestic', 'hvac', 'galley', 'other'].map((v) => ({ value: v, label: v })),
  },
  { key: 'critical', label: 'Critical circuit (3 % voltage drop)', type: 'checkbox' },
];
const netKindOptions: { value: NetKind; label: string }[] = [
  { value: 'dc+', label: 'DC positive' },
  { value: 'dc-', label: 'DC negative' },
  { value: 'ac-L', label: 'AC line' },
  { value: 'ac-N', label: 'AC neutral' },
  { value: 'ac-PE', label: 'AC earth' },
  { value: 'bond', label: 'Bonding' },
  { value: 'any', label: 'Any (inherit)' },
];
const neLink: FieldSpec = { key: 'neutralEarthLink', label: 'Neutral-earth link when supplying', type: 'checkbox' };

export const FIELDS: Record<ComponentType, FieldSpec[]> = {
  battery: [
    voltage,
    { key: 'capacityAh', label: 'Capacity per battery', type: 'number', unit: 'Ah' },
    { key: 'chemistry', label: 'Chemistry', type: 'select', options: [{ value: 'flooded', label: 'Flooded lead-acid' }, { value: 'agm', label: 'AGM' }, { value: 'gel', label: 'Gel' }, { value: 'lifepo4', label: 'LiFePO4 (lithium)' }] },
    { key: 'bankId', label: 'Bank id', type: 'text', hint: 'Batteries with the same bank id are summed as one paralleled bank. Give separate batteries, such as two engine start batteries, different ids.' },
    { key: 'maxDischargeA', label: 'Max continuous discharge', type: 'number', unit: 'A' },
    { key: 'shortCircuitA', label: 'Short-circuit current', type: 'number', unit: 'A', hint: 'From the battery datasheet; used to check the main fuse AIC.' },
  ],
  alternator: [voltage, ratedA, runHours('Engine hours in a typical day.')],
  'solar-array': [ratedW, { key: 'voltage', label: 'Open-circuit voltage', type: 'number', unit: 'V' }, { key: 'ratedA', label: 'Short-circuit current', type: 'number', unit: 'A', step: 0.1 }],
  mppt: [voltage, { ...ratedA, label: 'Rated charge current' }, runHours('Equivalent hours at full output: about 1 in a UK winter, 3 to 4 in summer.')],
  dcdc: [
    { key: 'inputVoltage', label: 'Input voltage', type: 'select', unit: 'V', options: [12, 24, 48].map((v) => ({ value: v, label: `${v} V` })) },
    { ...voltage, label: 'Output voltage' },
    { ...ratedA, label: 'Rated output current' },
    runHours('Hours a day its input source is charging, usually the engine hours.'),
    { key: 'isolated', label: 'Galvanically isolated (separate input and output negatives)', type: 'checkbox', hint: 'Untick for a non-isolated unit whose negatives are common internally. The tool then treats IN- and OUT- as one terminal.' },
  ],
  'split-charge-relay': [
    voltage,
    { ...ratedA, label: 'Continuous rating', hint: 'Should be at least the output of the largest charge source that feeds through it.' },
    { key: 'relayType', label: 'Operation', type: 'select', options: [{ value: 'vsr', label: 'Voltage sensitive (VSR)' }, { value: 'ignition', label: 'Ignition / D+ switched' }] },
    { key: 'dualSense', label: 'Dual sensing (charges either way)', type: 'checkbox', hint: 'Untick if it only closes when side A is being charged.' },
  ],
  charger: [voltage, { ...ratedA, label: 'Charge current' }, runHours('Hours a day on shore power or generator.')],
  inverter: [voltage, { ...ratedW, label: 'Continuous output' }, neLink],
  'inverter-charger': [voltage, { ...ratedW, label: 'Continuous inverter output' }, { key: 'chargerA', label: 'Charger current', type: 'number', unit: 'A' }, runHours('Hours a day charging from shore power or generator.'), neLink],
  'battery-switch': [ratedA, { key: 'closed', label: 'Closed (on) for calculations', type: 'checkbox' }],
  'control-switch': [
    ratedA,
    {
      key: 'switchAction',
      label: 'Action',
      type: 'select',
      options: [
        { value: 'changeover', label: 'Changeover, maintained (COM, NO, NC)' },
        { value: 'centre-off', label: 'Centre-off, momentary (ON)-OFF-(ON)' },
      ],
      hint: 'Centre-off momentary is the open/close switch for a pulse operated remote isolator: at rest neither contact is made.',
    },
    { key: 'closed', label: 'Operated (COM to NO) for calculations', type: 'checkbox', hint: 'Unticked, the switch is released and COM connects to NC. Cables on both contacts are sized for the position that loads them.', visible: (p) => p.switchAction !== 'centre-off' },
  ],
  'remote-isolator': [
    { ...voltage, label: 'Control voltage' },
    ratedA,
    { key: 'closed', label: 'Closed (on) for calculations', type: 'checkbox' },
    { key: 'latching', label: 'Pulse operated, latching (separate OPEN and CLOSE inputs)', type: 'checkbox', hint: 'As Blue Sea ML-RBS. Untick for a contactor held closed by its coil, which has a single COIL+ terminal. Changing this removes wires from terminals that no longer exist.' },
    { key: 'holdCurrentA', label: 'Control / coil current', type: 'number', unit: 'A', step: 0.05, min: 0, hint: 'For a contactor this is the holding current and is counted against the battery all day. For a pulse operated type it is the brief operating current on the +24H supply; leave 0 to size that wire from its fuse.' },
    { key: 'supplyFuseMinA', label: 'Minimum fuse, +24H supply', type: 'number', unit: 'A', step: 0.5, min: 0, hint: 'The fuse is external, at the battery end. Blue Sea ML-RBS: 10 A minimum.', visible: (p) => p.latching !== false },
    { key: 'switchFuseMinA', label: 'Minimum fuse, control switch supply', type: 'number', unit: 'A', step: 0.5, min: 0, hint: 'A separate external fuse feeding the switch common. Blue Sea ML-RBS: 2 A minimum.', visible: (p) => p.latching !== false },
    { key: 'manualOverride', label: 'Can be operated by hand at the switch', type: 'checkbox' },
    { key: 'controlFrom', label: 'Controlled from', type: 'text' },
  ],
  'battery-selector-12': [
    ratedA,
    {
      key: 'position',
      label: 'Position used for calculations',
      type: 'select',
      options: [
        { value: 'off', label: 'OFF' },
        { value: '1', label: '1' },
        { value: '2', label: '2' },
      ],
      hint: 'Check the design in each position you expect to use.',
    },
  ],
  'battery-selector': [
    ratedA,
    {
      key: 'position',
      label: 'Position used for calculations',
      type: 'select',
      options: [
        { value: 'off', label: 'OFF' },
        { value: '1', label: '1' },
        { value: '2', label: '2' },
        { value: 'both', label: 'BOTH (banks paralleled)' },
      ],
      hint: 'Check the design in each position you expect to use. BOTH joins the two banks.',
    },
  ],
  fuse: protection,
  'terminal-fuse': protection,
  'terminal-fuse-block': [{ key: 'interruptA', label: 'Interrupt rating', type: 'number', unit: 'A', hint: 'MRBF: 10 kA at 14 V, 5 kA at 32 V, 2 kA at 58 V.' }],
  breaker: protection,
  busbar: [{ key: 'netKind', label: 'Network', type: 'select', options: netKindOptions }, { key: 'portCount', label: 'Studs', type: 'number' }, ratedA],
  'dc-panel': [voltage],
  'clb-block': [voltage],
  shunt: [ratedA],
  'dc-load': [voltage, ...loadCommon],
  starter: [
    voltage,
    { key: 'amps', label: 'Cranking current', type: 'number', unit: 'A', hint: 'From the engine manual; typically 400 to 800 A for small diesels at 12 V.' },
  ],
  'shore-inlet': [{ ...ratedA, label: 'Inlet rating', type: 'select', options: [16, 32, 63].map((v) => ({ value: v, label: `${v} A` })) }],
  'galvanic-isolator': [ratedA],
  'isolation-transformer': [{ ...ratedW, label: 'Rating', unit: 'VA' }, neLink],
  generator: [{ ...ratedW, label: 'Continuous output' }, neLink],
  rcd: [{ key: 'rating', label: 'Rating', type: 'number', unit: 'A' }, { key: 'sensitivityMa', label: 'Sensitivity', type: 'select', unit: 'mA', options: [10, 30, 100, 300].map((v) => ({ value: v, label: `${v} mA` })) }],
  'ac-breaker-2p': [{ key: 'rating', label: 'Rating', type: 'number', unit: 'A' }],
  'transfer-switch': [ratedA],
  'ac-panel': [],
  'ac-load': [{ key: 'watts', label: 'Power', type: 'number', unit: 'W' }, { key: 'powerFactor', label: 'Power factor', type: 'number', step: 0.05 }, { key: 'hoursPerDay', label: 'Hours per day', type: 'number', unit: 'h', step: 0.1, min: 0, max: 24 }, loadCommon[4]],
  'ac-socket': [{ key: 'watts', label: 'Assumed load', type: 'number', unit: 'W' }, { key: 'hoursPerDay', label: 'Hours per day', type: 'number', unit: 'h', step: 0.1, min: 0, max: 24 }],
  'earth-plate': [],
  'bonding-bus': [{ key: 'portCount', label: 'Studs', type: 'number' }],
  anode: [],
  'underwater-metal': [],
  'n2k-backbone': [{ key: 'portCount', label: 'Drop connectors', type: 'number' }],
  'n2k-device': [{ key: 'amps', label: 'Network load', type: 'number', unit: 'A', step: 0.05, hint: 'LEN x 50 mA' }],
  'n2k-power': [voltage, { key: 'amps', label: 'Supply current', type: 'number', unit: 'A', step: 0.1 }, { key: 'hoursPerDay', label: 'Hours per day', type: 'number', unit: 'h', min: 0, max: 24 }],
  'terminal-block': [{ key: 'netKind', label: 'Network', type: 'select', options: netKindOptions }, { key: 'portCount', label: 'Terminals', type: 'number' }],
  junction: [],
};
