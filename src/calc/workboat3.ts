/**
 * Workboat Code Edition 3 rule set.
 *
 * Source: "The Workboat Code Edition 3 - The Safety of Small Workboats and
 * Pilot Boats - A Code of Practice", MCA, PDF published 22 January 2025, and
 * MIN 698 Amendment 2. Verbatim extracts of every clause cited here are in
 * docs/reference/workboat-code-ed3/. Messages paraphrase the Code; the clause
 * itself is authoritative.
 *
 * Section 9 of the Code is goal-based. It sets no cable sizing, voltage drop
 * or circuit protection rules of its own for ordinary workboats: those come
 * from the standards MIN 698 lists against 9.1.1 (BS EN ISO 13297, the BMEEA
 * Code of Practice, BS EN 60092-507), which the rest of the analysis applies.
 * This module adds the checks the Code itself states, and a checklist for the
 * requirements that a wiring schematic cannot show.
 */
import { isSelector } from '../model/catalogue';
import type { Component, Project, VesselInfo } from '../model/types';
import type { BankAnalysis, CheckResult, LoadCircuit } from './analysis';
import { buildNetwork, portKey, reachable, splitKey, type Hop, type Network } from './network';

const SMALL_OPEN_FORMS = new Set(['rib', 'inflatable', 'buoyant-collar', 'open']);
const NIGHT_CATEGORIES = new Set([0, 1, 2, 3, 5]);

function componentsOnPath(net: Network, hops: Hop[] | undefined): Component[] {
  const out: Component[] = [];
  for (const h of hops ?? []) {
    if (h.cableId) continue;
    const c = net.components.get(splitKey(h.from).component);
    if (c && !out.includes(c)) out.push(c);
  }
  return out;
}

function banksReachable(net: Network, starter: Component): Map<string, Component> {
  const reach = reachable(net, portKey(starter.id, 'pos'));
  const banks = new Map<string, Component>();
  for (const c of net.components.values()) {
    if (c.type !== 'battery') continue;
    if (reach.has(portKey(c.id, 'pos'))) banks.set(c.params.bankId ?? c.id, c);
  }
  return banks;
}

const fmtList = (items: string[]) => (items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

export function workboatCode3Checks(project: Project, net: Network, loads: LoadCircuit[], banks: BankAnalysis[]): CheckResult[] {
  const checks: CheckResult[] = [];
  const v = project.vessel;
  const push = (id: string, severity: CheckResult['severity'], clause: string, message: string, componentIds: string[] = [], cableIds: string[] = []) =>
    checks.push({ id: `wb3-${id}`, severity, message, componentIds, cableIds, standard: 'WB3', clause });
  const bankById = new Map(banks.map((b) => [b.bankId, b]));
  const bankName = (id: string) => bankById.get(id)?.name ?? id;

  // The same network with every battery switch closed and every selector on BOTH:
  // what each starter could be connected to, as opposed to what it is connected to as drawn.
  const potential = buildNetwork({
    ...project,
    components: project.components.map((c) =>
      c.type === 'battery-switch' || c.type === 'remote-isolator' ? { ...c, params: { ...c.params, closed: true } } : isSelector(c.type) ? { ...c, params: { ...c.params, position: 'both' as const } } : c,
    ),
  });

  // ---- 8.8 Engine starting -------------------------------------------------
  const starters = project.components.filter((c) => c.type === 'starter');
  const normalBankOfStarter = new Map<string, string[]>();
  for (const s of starters) {
    const normal = banksReachable(net, s);
    const possible = banksReachable(potential, s);
    normalBankOfStarter.set(s.id, [...normal.keys()]);
    if (possible.size === 0) continue; // reported by the general "no supply" check
    if (possible.size < 2) {
      const only = [...possible.keys()][0];
      push(
        `start-backup-${s.id}`,
        'error',
        '8.8.2',
        `${s.ref} ${s.params.name} can only be started from ${bankName(only)}. Where a battery is the sole means of starting, a back-up battery must be available and both batteries connected to the starter through a change-over switch, with an emergency link or other cross-connection so the engine can be started with a flat battery.`,
        [s.id, ...[...possible.values()].map((b) => b.id)],
      );
    }
    if (normal.size > 1) {
      push(
        `start-parallel-${s.id}`,
        'warning',
        '8.8.2',
        `${s.ref} ${s.params.name} is connected to ${fmtList([...normal.keys()].map(bankName))} at once in the switch positions drawn. Starting batteries shall not discharge in parallel; draw the selector or emergency link in its normal (open) position.`,
        [s.id, ...[...normal.values()].map((b) => b.id)],
      );
    }
    for (const id of possible.keys()) {
      const bank = bankById.get(id);
      if (bank && bank.chargeCurrentA === 0) {
        push(
          `start-charge-${s.id}-${id}`,
          'warning',
          '8.8.2',
          `${bank.name} can start ${s.ref} but has no charging source. A charging facility is required for the starting battery and its back-up.`,
          [s.id, ...bank.batteryIds],
        );
      }
    }
  }
  // Each engine on its own battery in normal running.
  for (let i = 0; i < starters.length; i++) {
    for (let j = i + 1; j < starters.length; j++) {
      const a = normalBankOfStarter.get(starters[i].id) ?? [];
      const shared = (normalBankOfStarter.get(starters[j].id) ?? []).filter((b) => a.includes(b));
      if (shared.length) {
        push(
          `start-shared-${starters[i].id}-${starters[j].id}`,
          'warning',
          '8.8.1',
          `${starters[i].ref} and ${starters[j].ref} both crank from ${fmtList(shared.map(bankName))} in the switch positions drawn. Electric starting is to be by independent batteries.`,
          [starters[i].id, starters[j].id],
        );
      }
    }
  }
  const engines = v.engineCount ?? 0;
  if (engines > 0 && v.propulsion !== 'sail' && v.propulsion !== 'electric' && starters.length < engines) {
    push(
      'start-not-drawn',
      'info',
      '8.8',
      `The vessel has ${engines} engine${engines === 1 ? '' : 's'} but ${starters.length} starter motor${starters.length === 1 ? ' is' : 's are'} drawn. Add an engine starter for each engine so the starting arrangements can be checked.`,
    );
  }

  // ---- 9.3.1.6 Battery disconnect switch ----------------------------------------
  // A remote isolator's own control circuit is necessarily upstream of its contacts, so it is not a bypass.
  const dcLoads = loads.filter((l) => l.kind === 'dc' && l.bankId && l.supplyPath && net.components.get(l.loadId)?.type !== 'remote-isolator');
  for (const bank of banks) {
    const fed = dcLoads.filter((l) => l.bankId === bank.bankId);
    if (!fed.length) continue;
    const withSwitch = fed.filter((l) => componentsOnPath(net, l.supplyPath).some((c) => c.type === 'battery-switch' || c.type === 'remote-isolator' || isSelector(c.type)));
    if (withSwitch.length === 0) {
      push(
        `disconnect-${bank.bankId}`,
        'error',
        '9.3.1.6',
        `${bank.name} has no battery disconnect switch between it and the circuits it supplies. A switch isolating all non-earthed poles is required.`,
        bank.batteryIds,
      );
    } else if (withSwitch.length < fed.length) {
      const bypass = fed.filter((l) => !withSwitch.includes(l));
      push(
        `disconnect-bypass-${bank.bankId}`,
        'info',
        '9.3.1.6',
        `${fmtList(bypass.map((l) => `${l.ref} ${l.name}`))} stay${bypass.length === 1 ? 's' : ''} live when the ${bank.name} disconnect switch is off. Confirm this is intended, for example for a bilge pump or alarm, and agreed with the Certifying Authority.`,
        bypass.map((l) => l.loadId),
      );
    }
  }

  // ---- 9.2.2 Lighting on different final circuits ----------------------------------
  if (v.enclosedSpaces) {
    const lighting = loads.filter((l) => l.category === 'lighting' && l.protection.length);
    const circuits = new Set(lighting.map((l) => `${l.protection[0].componentId}/${l.protection[0].circuitId ?? ''}`));
    if (lighting.length && circuits.size < 2) {
      push(
        'lighting-circuits',
        'warning',
        '9.2.2',
        'All lighting in the accommodation and working spaces is on one final circuit. Lighting is to be distributed on different final circuits so that a single circuit failure does not remove all light.',
        lighting.map((l) => l.loadId),
      );
    }
  }

  // ---- 11.2.1.1 Bilge pumps -------------------------------------------------------------
  const bilge = loads.filter((l) => l.category === 'bilge');
  const smallCat6 = SMALL_OPEN_FORMS.has(v.hullForm ?? '') && (v.loaM ?? 99) < 6 && v.areaCategory === 6;
  if (!bilge.length && !smallCat6) {
    push('bilge-none', 'warning', '11.2.1.1', 'No powered bilge pump is drawn. Each separate space needs a hand bilge pump and an engine driven or independently powered bilge pump. Add the pump, or record that it is engine driven.');
  }
  if (bilge.length >= 2) {
    const sources = new Set(bilge.map((l) => l.bankId ?? l.sourceId ?? 'none'));
    if (sources.size < 2) {
      push(
        'bilge-sources',
        'warning',
        '11.2.1.1',
        `${fmtList(bilge.map((l) => l.ref))} are all supplied from ${bankName([...sources][0])}. Where two powered bilge pumps are provided they shall be powered by independent sources.`,
        bilge.map((l) => l.loadId),
      );
    }
  }

  // ---- 18.1 Navigation lights ----------------------------------------------------------------
  const nav = loads.filter((l) => l.category === 'navigation');
  if (!nav.length) {
    push(
      'nav-none',
      v.nightOperation ? 'error' : 'warning',
      '18.1',
      `No navigation light circuit is drawn (load category "navigation"). The vessel must comply with the collision regulations${v.nightOperation ? ', and it operates outside daylight' : ''}.`,
    );
  }

  // ---- 17.1.2, 17.3.6 Radio supply ---------------------------------------------------------------
  const radio = loads.filter((l) => l.category === 'communications');
  if (!radio.length) {
    push('radio-none', 'warning', '17.1.2', 'No fixed radio is drawn (load category "communications"). A continuously available GMDSS communication system is required; take the carriage list from Table 17.2.1.');
  }
  for (const bankId of new Set(radio.map((l) => l.bankId).filter((b): b is string => !!b))) {
    const bank = bankById.get(bankId);
    if (!bank) continue;
    const ids = radio.filter((l) => l.bankId === bankId).map((l) => l.loadId);
    if (bank.chargeCurrentA === 0) {
      push(
        `radio-charge-${bankId}`,
        'error',
        '17.3.6',
        `The radio is supplied from ${bank.name}, which has no charging source. An alternative supply is required: charging able to restore the battery within 10 hours, or a back-up battery sufficient for the voyage.`,
        [...ids, ...bank.batteryIds],
      );
    } else if (bank.chargeCurrentA * 10 < bank.usableAh) {
      push(
        `radio-recharge-${bankId}`,
        'warning',
        '17.3.6',
        `${bank.name} supplies the radio. Its charging sources total ${bank.chargeCurrentA.toFixed(0)} A, which returns ${(bank.chargeCurrentA * 10).toFixed(0)} Ah in 10 hours against ${bank.usableAh.toFixed(0)} Ah usable. Confirm the battery can be recharged to the required capacity within 10 hours, or provide a back-up battery.`,
        [...ids, ...bank.batteryIds],
      );
    }
  }

  // ---- 9.7.2.1 / 9.7.3.1 Three-hour endurance of radio and navigation supplies ----------------------
  for (const bank of banks) {
    const critical = bank.loads.filter((l) => l.category === 'communications' || l.category === 'navigation');
    const amps = critical.reduce((s, l) => s + l.currentA, 0);
    if (amps <= 0) continue;
    const hours = bank.usableAh / amps;
    if (hours < 3) {
      push(
        `endurance-${bank.bankId}`,
        'warning',
        '9.7.2.1 / 9.7.3.1',
        `Radio and navigation loads on ${bank.name} draw ${amps.toFixed(1)} A, which its usable ${bank.usableAh.toFixed(0)} Ah supports for ${hours.toFixed(1)} hours. An emergency supply to fixed radio, navigation lights and navigation equipment is to last at least 3 hours.`,
        critical.map((l) => l.loadId),
      );
    }
  }

  // ---- Operation outside daylight (3.10.1, 5.9.2.6, Appendix 1) --------------------------------------
  const smallOpen = SMALL_OPEN_FORMS.has(v.hullForm ?? '');
  if (v.nightOperation && v.areaCategory !== undefined && (v.areaCategory === 4 || v.areaCategory === 6)) {
    push(
      'night-category',
      'warning',
      '3.10.1 / Appendix 1',
      `Area Category ${v.areaCategory} is defined as operation in daylight, but the vessel is recorded as operating outside daylight. For a RIB or open boat without a substantial enclosure the Code provides for this through Appendix 1, as an "Area Category 3 Restricted" endorsement to a vessel certificated for area category 3 or 5. Confirm the certificate basis with the Certifying Authority.`,
    );
  }
  if (smallOpen && (v.cat3Restricted || (v.nightOperation && (v.areaCategory === 3 || v.areaCategory === 5)))) {
    push(
      'appendix1',
      'info',
      'Appendix 1',
      `Operation of a RIB or open boat outside daylight under "Area Category 3 Restricted" is subject to the conditions of Figure A1.1 (page 200 of the Code), which for some combinations include a secondary means of propulsion with totally independent systems. Read the cell that applies and record its conditions.${starters.length >= 2 ? ' The starting checks above test that each engine cranks from its own battery.' : ''}`,
    );
  }

  // ---- Lithium and battery propulsion ------------------------------------------------------------------
  const lithium = project.components.filter((c) => c.type === 'battery' && c.params.chemistry === 'lifepo4');
  if (lithium.length) {
    push(
      'lithium',
      'info',
      'MGN 550',
      'Lithium-ion batteries are fitted. MGN 550 (M+F) Amendment 1 gives the MCA guidance on their design, installation and operation; it is not checked automatically.',
      lithium.map((c) => c.id),
    );
  }
  if (v.propulsion === 'electric') {
    push('annex1', 'info', 'Annex 1', 'Batteries used as a source of power for propulsion fall under Annex 1 of the Code (battery box or room, ventilation, BMS, emergency power-off, detection). Annex 1 is not checked automatically.');
  }

  return checks;
}

// ---------------------------------------------------------------------------
// Checklist: requirements a schematic cannot show
// ---------------------------------------------------------------------------

export type Applicability = 'applies' | 'conditional' | 'na';

export interface ChecklistItem {
  id: string;
  clause: string;
  group: string;
  text: string;
  /** Whether the item applies to this vessel, and the condition when it depends on something the tool does not know. */
  applies: (project: Project) => { state: Applicability; condition?: string };
}

const always = () => ({ state: 'applies' as const });
const cond = (condition: string) => () => ({ state: 'conditional' as const, condition });
const cats = (list: number[], label: string) => (p: Project) => {
  const c = p.vessel.areaCategory;
  if (c === undefined) return { state: 'conditional' as const, condition: `Area category ${label}; set the area category in Settings` };
  return list.includes(c) ? { state: 'applies' as const } : { state: 'na' as const, condition: `Area category ${label} only` };
};
const hasVented = (p: Project) => p.components.some((c) => c.type === 'battery' && c.params.chemistry === 'flooded');
const isSmallOpen = (v: VesselInfo) => SMALL_OPEN_FORMS.has(v.hullForm ?? '');

export const WB3_CHECKLIST: ChecklistItem[] = [
  { id: '9.1.1', clause: '9.1.1', group: 'General', text: 'Electrical equipment and its installation are suitable for a marine environment and meet the standards MIN 698 lists (BS EN ISO 13297, BMEEA Code of Practice, BS EN 60092-507 and others).', applies: always },
  { id: '9.1.2', clause: '9.1.2', group: 'General', text: 'The installation is earthed and bonded so that the vessel and persons on board are protected against electrical hazards.', applies: always },
  { id: '9.4.1', clause: '9.4.1', group: 'General', text: 'Cables are protected from degradation, kept off damaging surfaces, protected from chafe where they pass through structure or stowage spaces, and routed to minimise electromagnetic interference.', applies: always },
  { id: '9.5.1', clause: '9.5.1', group: 'General', text: 'Electrical equipment in any space with a risk of explosion complies with a standard for prevention of ignition (ignition protected or Ex rated).', applies: cond('Spaces where petrol vapour, LPG or battery gas can collect') },
  { id: '9.6.1', clause: '9.6.1', group: 'General', text: 'Lightning risk has been assessed, and protection fitted where the risk is considerable (ISO/TR 10134).', applies: cond('Where a considerable risk of lightning strike is identified') },

  { id: '9.3.1.2', clause: '9.3.1.2', group: 'Batteries', text: 'Battery terminals are protected from contact with metallic objects.', applies: always },
  { id: '9.3.1.3', clause: '9.3.1.3', group: 'Batteries', text: 'Every battery charging system prevents overcharging and over-voltage and has a charge indicator.', applies: always },
  { id: '9.3.1.5', clause: '9.3.1.5', group: 'Batteries', text: 'Back-up batteries are fully charged before departure (operating procedure).', applies: always },
  { id: '9.3.1.6', clause: '9.3.1.6', group: 'Batteries', text: 'Each battery disconnect switch isolates all non-earthed poles simultaneously (both poles on an insulated two-wire system).', applies: always },
  { id: '9.3.2.1', clause: '9.3.2.1', group: 'Batteries', text: 'Batteries are firmly secured and located where they are not likely to flood in normal operation or after minor damage.', applies: always },
  { id: '9.3.2.2', clause: '9.3.2.2', group: 'Batteries', text: 'Ventilated batteries have drip trays to collect electrolyte.', applies: (p) => (hasVented(p) ? { state: 'applies' } : { state: 'conditional', condition: 'Vented (flooded) batteries' }) },
  { id: '9.3.2.3', clause: '9.3.2.3', group: 'Batteries', text: 'A battery space where dangerous gases can occur is ventilated: air in below the top of the batteries, exhausted from the highest point directly to open air, with no re-entry.', applies: (p) => (hasVented(p) ? { state: 'applies' } : { state: 'conditional', condition: 'Where dangerous gases can occur in the stowage space' }) },
  { id: '9.3.2.4', clause: '9.3.2.4', group: 'Batteries', text: 'Battery installation and ventilation follow national and recognised Classification Society standards for battery installations.', applies: always },
  { id: 'mgn550', clause: 'MGN 550', group: 'Batteries', text: 'Lithium-ion installation follows MGN 550 (M+F) Amendment 1: battery standard, BMS, location, risk assessment and crew training.', applies: (p) => (p.components.some((c) => c.type === 'battery' && c.params.chemistry === 'lifepo4') ? { state: 'applies' } : { state: 'na', condition: 'Lithium-ion batteries only' }) },

  { id: '8.9.1', clause: '8.9.1', group: 'Machinery', text: 'A kill cord is fitted in the engine stop circuit and attached to the helmsperson whenever the engine is running and in gear.', applies: (p) => (isSmallOpen(p.vessel) ? { state: 'applies' } : { state: 'conditional', condition: 'RIBs, inflatables, open boats and any vessel where the helmsperson may fall overboard' }) },
  { id: '8.9.2', clause: '8.9.2', group: 'Machinery', text: 'A spare kill cord is carried, or the kill system can be overridden, or a sprung-loaded throttle is fitted.', applies: (p) => (isSmallOpen(p.vessel) ? { state: 'applies' } : { state: 'conditional', condition: 'As 8.9.1' }) },
  { id: '8.1.3', clause: '8.1.3', group: 'Machinery', text: 'Where there are multiple engine spaces, each is a totally independent system with separate fuel, control and electrical systems.', applies: (p) => (p.vessel.propulsion === 'outboard' ? { state: 'na', condition: 'Vessels with multiple engine spaces' } : { state: 'conditional', condition: 'Vessels with multiple engine spaces' }) },

  { id: '11.2.1.1', clause: '11.2.1.1', group: 'Bilge', text: 'Each separate space has a hand bilge pump and an engine driven or independently powered bilge pump, and can be drained after the failure of one pump.', applies: (p) => (isSmallOpen(p.vessel) && (p.vessel.loaM ?? 99) < 6 && p.vessel.areaCategory === 6 ? { state: 'na', condition: 'Relaxed by 11.2.1.2 for open boats and RIBs under 6 m in area category 6' } : { state: 'applies' }) },
  { id: '11.1.6', clause: '11.1.6', group: 'Bilge', text: 'No auto-start bilge pump is fitted in a space containing potential pollutants.', applies: cond('Spaces containing potential pollutants, such as an engine space') },
  { id: '11.3.1', clause: '11.3.1', group: 'Bilge', text: 'A bilge alarm is fitted in any watertight compartment containing propulsion machinery and in any compartment where water may accumulate unseen.', applies: cond('Depends on the compartments of the vessel') },
  { id: '11.3.3', clause: '11.3.3', group: 'Bilge', text: 'Bilge alarms are audible at the control position in all conditions, with a visual indication there too where more than one alarm is fitted.', applies: cond('Where a bilge alarm is fitted') },

  { id: '9.2.4', clause: '9.2.4', group: 'Lighting', text: 'Lighting is designed and placed to preserve the night vision of the navigation watchkeeper.', applies: always },
  { id: '9.2.5', clause: '9.2.5', group: 'Lighting', text: 'Deck areas used for deck operations at night have an appropriate level of light.', applies: (p) => (p.vessel.nightOperation ? { state: 'conditional', condition: 'Vessels carrying out deck operations at night' } : { state: 'na', condition: 'Deck operations at night' }) },
  { id: '9.7.1.1', clause: '9.7.1.1 / 9.7.1.2', group: 'Lighting', text: 'Where general lighting comes from a centralised system, an alternative source of lighting (emergency supply or independent light source) is provided, sufficient for safe operation, mustering, evacuation and recovery of persons from the water.', applies: (p) => (p.vessel.enclosedSpaces ? { state: 'applies' } : { state: 'conditional', condition: 'General lighting from a centralised electrical system' }) },
  { id: '18.1', clause: '18.1', group: 'Lighting', text: 'Navigation lights comply with the collision regulations for the vessel length (positions, arcs, ranges; on a RIB heights are measured from the top of the collar).', applies: always },
  { id: '14.12.1', clause: '14.12.1', group: 'Lighting', text: 'A waterproof electric signalling lamp and a searchlight, or a portable daylight signalling lamp with searchlight capability, is provided.', applies: cats([0, 1, 2, 3, 5], '0, 1, 2, 3 or 5') },
  { id: '19.4.1', clause: '19.4.1', group: 'Lighting', text: 'A waterproof electric lamp suitable for signalling is carried.', applies: always },
  { id: '19.2.7', clause: '19.2.7', group: 'Lighting', text: 'A compass light is fitted.', applies: cats([0, 1, 2, 3, 5], '0, 1, 2, 3 or 5') },

  { id: '17.2.1', clause: '17.2.1', group: 'Radio and navigation', text: 'Radio equipment meets Table 17.2.1 for the GMDSS sea area and area category (read the table on page 136 of the Code).', applies: always },
  { id: '17.3.7', clause: '17.3.7', group: 'Radio and navigation', text: 'The radio battery is located where it is not likely to flood, and arranged so that communications are not interrupted in adverse conditions.', applies: always },
  { id: '17.3.8', clause: '17.3.8', group: 'Radio and navigation', text: 'Fully charged, the batteries provide the minimum required hours of operation of the GMDSS installation.', applies: always },
  { id: '9.7.2.1', clause: '9.7.2.1', group: 'Radio and navigation', text: 'An emergency power supply to fixed radio equipment lasts at least 3 hours after failure of the main supply.', applies: cond('Required where such a supply is installed; otherwise recommended (9.7.2.2)') },
  { id: '9.7.3.1', clause: '9.7.3.1', group: 'Radio and navigation', text: 'Emergency power supplies to navigation lights and navigation equipment last at least 3 hours after failure of the main supply.', applies: cond('Required where such supplies are installed; otherwise recommended (9.7.3.2)') },
  { id: '17.4.7', clause: '17.4.7', group: 'Radio and navigation', text: 'Charging facilities or spare batteries give at least 8 hours of portable VHF DSC operation at all times.', applies: always },
  { id: '17.10.1', clause: '17.10.1', group: 'Radio and navigation', text: 'The GMDSS radio installation is surveyed every 5 years by an authorised organisation.', applies: always },
  { id: '19.5.1', clause: '19.5.1', group: 'Radio and navigation', text: 'An echo sounder or other effective means of measuring depth is fitted.', applies: always },
  { id: '19.7.1', clause: '19.7.1', group: 'Radio and navigation', text: 'Electronic position fixing, a distance log, 3 cm radar and an AIS transceiver are fitted.', applies: cats([0, 1, 2], '0, 1 or 2') },
  { id: '15.6.2.1', clause: '15.6.2.1', group: 'Radio and navigation', text: 'Fire detectors to EN 54 are fitted in machinery spaces, accommodation, spaces with fuel-burning appliances and areas of concentrated electrical equipment.', applies: cond('Only where such spaces exist') },

  { id: 'appendix1', clause: 'Appendix 1', group: 'Operation and documents', text: 'For operation outside daylight under "Area Category 3 Restricted": a full written risk assessment exists and the conditions of Figure A1.1 are recorded on the Certificate.', applies: (p) => (isSmallOpen(p.vessel) && (p.vessel.nightOperation || p.vessel.cat3Restricted) ? { state: 'applies' } : { state: 'na', condition: 'RIBs and open boats without a substantial enclosure operating outside daylight' }) },
  { id: '3.8.2', clause: '3.8.2', group: 'Operation and documents', text: 'The vessel is maintained and equipped as documented in the SWB2, and any change to the electrical installation is agreed in writing with the Certifying Authority before it is made.', applies: always },
  { id: '3.14.2', clause: '3.14.2', group: 'Operation and documents', text: 'A new risk assessment is made when equipment is added, the vessel is converted or the area category changes.', applies: always },
];

export const WB3_NIGHT_CATEGORIES = NIGHT_CATEGORIES;
