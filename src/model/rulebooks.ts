import type { RulebookSettings, StandardId, VesselUse } from './types';

export interface StandardInfo {
  id: StandardId;
  title: string;
  summary: string;
}

export const STANDARDS: StandardInfo[] = [
  {
    id: 'ISO10133',
    title: 'ISO 10133 - Small craft, extra-low-voltage DC installations',
    summary: 'DC systems up to 50 V on recreational craft. Cable ratings, protection, battery installation.',
  },
  {
    id: 'ISO13297',
    title: 'ISO 13297 - Small craft, AC and DC installations',
    summary: 'Small craft electrical systems: shore power, RCDs, neutral-earth bonding, cable ratings. The current edition also covers DC and replaces ISO 10133.',
  },
  {
    id: 'BMEA',
    title: 'BMEA Code of Practice',
    summary: 'British Marine Electrical Association guidance for UK leisure and small commercial craft.',
  },
  {
    id: 'MCA',
    title: 'MCA small commercial vessel codes',
    summary: 'Generic reminders for coded vessels (bilge, navigation lights, second battery). For workboats use Workboat Code Edition 3 instead.',
  },
  {
    id: 'WB3',
    title: 'Workboat Code Edition 3 - MCA code of practice for small workboats and pilot boats',
    summary: 'Starting arrangements, battery disconnects, bilge, radio and navigation supplies checked against the Code, plus a checklist for items a schematic cannot show. Cable sizing and protection come from the standards MIN 698 lists (ISO 13297, BMEEA).',
  },
  {
    id: 'BS7671',
    title: 'BS 7671 - AC side',
    summary: 'UK wiring regulations approach to RCD selection, earthing and voltage drop for the 230 V system.',
  },
  {
    id: 'CLASS',
    title: 'Class rules (Lloyd’s Register, DNV, BV)',
    summary: 'Classed vessels. The tool applies its conservative defaults; class approval is a separate process.',
  },
];

export function defaultRulebook(vesselUse: VesselUse = 'leisure'): RulebookSettings {
  const standards: StandardId[] =
    vesselUse === 'leisure'
      ? ['ISO10133', 'ISO13297', 'BMEA']
      : vesselUse === 'commercial'
        ? ['ISO10133', 'ISO13297', 'BMEA', 'MCA']
        : vesselUse === 'workboat'
          ? ['ISO13297', 'BMEA', 'WB3']
          : ['ISO10133', 'ISO13297', 'CLASS'];
  return {
    standards,
    vesselUse,
    dcCriticalVdPct: 3,
    dcGeneralVdPct: 10,
    acVdPct: 5,
    maxUnprotectedBatteryM: 0.2,
    protectionMarginFactor: 1.25,
    engineSpaceDerate: 0.85,
    dodByChemistry: { flooded: 0.5, agm: 0.5, gel: 0.5, lifepo4: 0.8 },
    copperResistivity: 0.0175,
    requireGalvanicIsolation: true,
    autonomyDays: vesselUse === 'commercial' || vesselUse === 'workboat' ? 1 : 2,
    starterVdPct: 5,
    defaultInsulationDc: 105,
    defaultInsulationAc: 70,
  };
}

export const VESSEL_USES: { id: VesselUse; label: string; description: string }[] = [
  { id: 'leisure', label: 'Leisure craft', description: 'Recreational Craft Regulations: ISO 10133 / ISO 13297 with the BMEA Code of Practice.' },
  { id: 'workboat', label: 'Workboat Code Edition 3', description: 'Small workboats and pilot boats under the MCA Workboat Code Edition 3, with ISO 13297 and the BMEEA Code of Practice as listed in MIN 698.' },
  { id: 'commercial', label: 'Other MCA coded commercial', description: 'Generic small commercial vessel reminders on top of the leisure standards.' },
  { id: 'classed', label: 'Classed vessel', description: 'Class society rules. Conservative defaults; class approval handled separately.' },
];
