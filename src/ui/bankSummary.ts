import type { BankAnalysis } from '../calc/analysis';

export interface BankFigure {
  label: string;
  value: string;
  bad?: boolean;
}

/** A running time in the most readable unit. */
export function fmtDuration(hours: number): string {
  if (!Number.isFinite(hours)) return 'no limit';
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${hours.toFixed(1)} h`;
  return `${(hours / 24).toFixed(1)} days`;
}

const SOURCE_LABEL: Record<string, string> = {
  alternator: 'alternator',
  mppt: 'solar',
  dcdc: 'DC-DC',
  charger: 'charger',
  'inverter-charger': 'inverter-charger',
};

/**
 * The figures shown for a battery bank, in the Inspector and on the Loads page.
 * Demand and supply are kept apart: what the loads take, what the charging
 * sources can give, and how long the bank lasts with no charging at all.
 */
export function bankFigures(bank: BankAnalysis, targetDays: number): BankFigure[] {
  const out: BankFigure[] = [
    { label: 'Capacity', value: `${bank.capacityAh.toFixed(0)} Ah (${bank.usableAh.toFixed(0)} Ah usable)` },
    { label: 'Peak load', value: `${bank.peakLoadA.toFixed(0)} A` },
    { label: 'Daily consumption', value: `${bank.dailyAh.toFixed(0)} Ah (average ${bank.averageLoadA.toFixed(1)} A)` },
  ];
  if (bank.chargeCurrentA > 0) {
    const byType = new Map<string, number>();
    for (const s of bank.chargeSources) byType.set(s.type, (byType.get(s.type) ?? 0) + s.amps);
    const parts = [...byType].map(([type, amps]) => `${SOURCE_LABEL[type] ?? type} ${amps.toFixed(0)} A`);
    out.push({ label: 'Charging available', value: `${bank.chargeCurrentA.toFixed(0)} A${parts.length > 1 ? ` (${parts.join(', ')})` : parts.length ? ` (${parts[0].replace(/ \d+ A$/, '')})` : ''}` });
    const spare = bank.chargeCurrentA - bank.peakLoadA;
    // Charging below the peak load is normal (the peak assumes everything on at once), so it is not flagged.
    out.push({ label: 'Charging against peak load', value: spare >= 0 ? `${spare.toFixed(0)} A more than the peak load` : `${(-spare).toFixed(0)} A less than the peak load` });
    if (bank.chargerCurrentA > 0) {
      out.push({ label: 'Charger rate', value: `${(bank.chargeRateC * 100).toFixed(0)} % of capacity`, bad: bank.chemistry !== 'lifepo4' && bank.chargeRateC > 0.3 });
    }
    if (bank.chargeAhPerDay !== undefined) {
      const net = bank.chargeAhPerDay - bank.dailyAh;
      out.push({
        label: 'Daily charge',
        value: `up to ${bank.chargeAhPerDay.toFixed(0)} Ah (${net >= 0 ? 'covers the loads' : `${(-net).toFixed(0)} Ah short`})${bank.chargeHoursMissing ? ', some sources have no hours' : ''}`,
        bad: net < 0,
      });
    } else {
      out.push({ label: 'Daily charge', value: 'enter running hours on the charging sources' });
    }
  } else {
    out.push({ label: 'Charging available', value: 'none connected', bad: bank.loads.length > 0 });
  }
  const hours = bank.autonomyDays * 24;
  out.push({
    label: 'With no charging',
    value: bank.dailyAh > 0 ? `lasts ${fmtDuration(hours)} at average load, ${fmtDuration(bank.peakRuntimeHours)} at peak` : bank.peakLoadA > 0 ? `lasts ${fmtDuration(bank.peakRuntimeHours)} at peak load` : 'no loads',
    bad: bank.dailyAh > 0 && bank.autonomyDays < targetDays,
  });
  return out;
}

/** The loads that make up the daily consumption, largest first. */
export function bankConsumers(bank: BankAnalysis): { loadId: string; label: string; detail: string; ah: number }[] {
  return bank.loads
    .map((l) => ({
      loadId: l.loadId,
      label: `${l.ref} ${l.name}`,
      detail: l.intermittent
        ? `${l.currentA.toFixed(0)} A cranking, not counted`
        : l.hoursPerDay === 0 && l.dailyWh > 0
          ? `energy of the loads it feeds, ${l.currentA.toFixed(0)} A at full output`
          : `${l.currentA.toFixed(1)} A × ${l.hoursPerDay.toFixed(1)} h${l.dutyCycle !== 1 ? ` × ${l.dutyCycle.toFixed(2)}` : ''}`,
      ah: l.dailyWh / bank.voltage,
    }))
    .sort((a, b) => b.ah - a.ah);
}
