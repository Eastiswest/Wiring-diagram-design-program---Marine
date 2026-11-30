import type { Analysis, Severity } from '../../calc/analysis';
import { WB3_CHECKLIST } from '../../calc/workboat3';
import { STANDARDS } from '../../model/rulebooks';
import { useProject } from '../../store/project';

const ORDER: Severity[] = ['error', 'warning', 'info'];
const TITLES: Record<Severity, string> = { error: 'Errors', warning: 'Warnings', info: 'Information' };

export function ChecksView({ analysis }: { analysis: Analysis }) {
  const focusOn = useProject((s) => s.focusOn);
  const standards = useProject((s) => s.project.rulebook.standards);
  const project = useProject((s) => s.project);
  const setChecklist = useProject((s) => s.setChecklist);
  const wb3 = standards.includes('WB3');
  const items = wb3 ? WB3_CHECKLIST.map((item) => ({ item, ...item.applies(project), entry: project.checklist?.[item.id] ?? {} })) : [];
  const live = items.filter((i) => i.state !== 'na');
  const done = live.filter((i) => i.entry.done).length;
  const groups = [...new Set(items.map((i) => i.item.group))];
  return (
    <div className="page">
      <h2>Design checks</h2>
      <p className="muted">
        Rules applied: {standards.map((s) => STANDARDS.find((x) => x.id === s)?.title.split(' - ')[0] ?? s).join(', ')}. Errors must be resolved before the design is issued; warnings need an engineering decision. Click a finding to locate it.
      </p>
      {analysis.checks.length === 0 ? <p className="ok">No findings. The design passes every automated check.</p> : null}
      {ORDER.map((sev) => {
        const items = analysis.checks.filter((c) => c.severity === sev);
        if (!items.length) return null;
        return (
          <section key={sev} className="card">
            <h3>{TITLES[sev]} <span className="muted">({items.length})</span></h3>
            <ul className="check-list">
              {items.map((c) => (
                <li key={c.id} className={`check ${c.severity}`} onClick={() => focusOn({ componentIds: c.componentIds, cableIds: c.componentIds.length ? [] : c.cableIds })}>
                  <span className="sev">{c.severity}</span>
                  <span className="msg">{c.message}</span>
                  {c.standard && c.standard !== 'general' ? <span className="std">{c.standard}{c.clause ? ` ${c.clause}` : ''}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {wb3 ? (
        <section className="card">
          <h3>Workboat Code Edition 3 checklist <span className="muted">({done} of {live.length} confirmed)</span></h3>
          <p className="muted">
            Requirements of the Code that a wiring schematic cannot show. Tick each once confirmed on the vessel and add a note for the surveyor. Items marked conditional depend on a feature of the vessel; items that do not apply to this vessel are greyed out. Change the vessel details in Settings to update what applies.
          </p>
          {groups.map((g) => (
            <div key={g} className="checklist-group">
              <h4>{g}</h4>
              <table className="data checklist">
                <tbody>
                  {items.filter((i) => i.item.group === g).map(({ item, state, condition, entry }) => (
                    <tr key={item.id} className={state === 'na' ? 'muted-row' : ''}>
                      <td className="tick"><input type="checkbox" disabled={state === 'na'} checked={Boolean(entry.done)} onChange={(e) => setChecklist(item.id, { done: e.target.checked })} /></td>
                      <td className="clause">{item.clause}</td>
                      <td>
                        {item.text}
                        {state !== 'applies' && condition ? <div className="condition">{state === 'na' ? 'Not applicable: ' : 'Applies if: '}{condition}</div> : null}
                      </td>
                      <td className="note"><input className="cell" placeholder="Note" disabled={state === 'na'} value={entry.note ?? ''} onChange={(e) => setChecklist(item.id, { note: e.target.value })} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          <p className="muted">
            Source: The Workboat Code Edition 3 (MCA, PDF published 22 January 2025) and MIN 698 Amendment 2. Wording here is a paraphrase; the clause is authoritative. Verbatim extracts are in the repository under <code>docs/reference/workboat-code-ed3</code>. Radio carriage (Table 17.2.1) and the night-operation matrix (Figure A1.1) must be read from the Code itself.
          </p>
        </section>
      ) : null}
      <section className="card">
        <h3>What is checked</h3>
        <ul className="plain">
          <li>Every load has a supply and return path, a fuse or breaker on the supply, and a source of the right voltage.</li>
          <li>Cable capacity after derating (insulation grade, bundling, ambient temperature, engine space) covers the circuit current and the protective device rating.</li>
          <li>Voltage drop at each load against the critical and general limits in the rulebook, using the total current in every shared cable.</li>
          <li>Battery main fuse present, close to the terminal, and of a suitable interrupt rating for lithium banks.</li>
          <li>Shore power: 30 mA RCD, double-pole main disconnect close to the inlet, galvanic isolation, neutral-earth link at onboard sources, protective earth on every AC load.</li>
          <li>Bank autonomy against the target days and charge rate against the chemistry.</li>
          <li>Bonding of underwater metals and anodes, NMEA 2000 power and network load, conductor colours.</li>
          <li>MCA coded vessels: bilge, navigation light and second bank reminders.</li>
          <li>Workboat Code Edition 3: back-up starting battery with change-over and emergency link, independent start batteries, battery disconnect switches, lighting circuits, bilge pump sources, radio supply and recharge, three-hour endurance of radio and navigation supplies, and operation outside daylight against the area category.</li>
        </ul>
        <p className="muted">Cable rating tables are seeded from published UK tables and must be verified against the licensed standard before issue. They are editable in one file, <code>src/data/cableTables.ts</code>.</p>
      </section>
    </div>
  );
}
