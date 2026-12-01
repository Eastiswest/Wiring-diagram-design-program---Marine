# Marine Electrical Designer

A browser-based tool for designing small-craft electrical systems (DC and 230 V AC) to UK practice: draw the system as a schematic, and the tool sizes the cables, runs the load and battery analysis, checks the design against the selected rulebook and generates the point-to-point wiring list from the same data.

Everything runs in the browser. Projects are saved as JSON files and autosaved to browser storage. No backend, no account.

## What it does

- **Schematic editor.** Drag components from the palette (batteries, alternators, solar, DC-DC, chargers, inverter/chargers, switches, fuses, breakers, busbars, distribution panels, loads, shore inlet, galvanic isolator, isolation transformer, generator, RCDs, transfer switch, AC panel, sockets, hull earth, bonding bus, anodes, underwater metals, NMEA 2000 backbone and devices). Drag between terminals to run a cable. Terminals are typed (DC+, DC-, AC L/N/PE, bonding, NMEA 2000) and the editor only allows compatible connections.
- **Automatic cable sizing.** Every cable is traced to its source. The design current is the sum of the loads it carries (or the charge current it delivers). The cable is sized so its derated capacity covers both that current and the rating of the device protecting it, then upsized where needed to meet the voltage drop limit at every load. Derating covers insulation grade, bundling, ambient temperature and engine spaces. Any cable can be fixed to a manual size, in which case the checks report if it is too small.
- **Load analysis.** Daily Ah budget per battery bank (current × hours × duty cycle, cranking excluded), usable capacity from chemistry and depth of discharge, peak and average load, how long the bank lasts with no charging, and the charging available against the peak load. Give charging sources running hours per day to credit them in the daily balance. Energy drawn through inverters and DC-DC converters is charged back to the bank that feeds them. Connected load per AC source.
- **Design checks.** Missing protection, protection versus cable capacity and load current, voltage drop, battery main fuse placement and interrupt rating for lithium, shore power RCD and double-pole disconnect, galvanic isolation, neutral-earth link at onboard AC sources, protective earth on every AC load, bonding of underwater metals, NMEA 2000 power, conductor colours, mixed networks, mixed voltages, bank autonomy and charge rate, plus reminders for MCA coded vessels.
- **Point-to-point wiring list.** For every component, which cable lands on each terminal and where the other end goes, with size, colour and length. Printable.
- **Cable schedule** with inline editing of length, size and colour.
- **Export** of the schematic as a true vector SVG with a title block, or as PNG.
- **Rulebook per project.** Choose the vessel use (leisure, MCA coded commercial, classed) and the standards to check against (ISO 10133, ISO 13297, BMEA Code of Practice, MCA codes, BS 7671 for the AC side, class rules). Voltage drop limits, protection margins, depth of discharge and other limits are editable in Settings.

## Workboat Code Edition 3

Choose "Workboat Code Edition 3" as the vessel use, or tick it under Standards, and set the vessel details in Settings (hull form, length, area category, propulsion, number of engines, operation outside daylight). The tool then:

- checks what the Code states and a schematic can show, each finding tagged with its clause: a back-up starting battery reachable through a change-over switch or emergency link and not paralleled in normal running (8.8.2), independent start batteries per engine (8.8.1), a disconnect switch on every bank (9.3.1.6), lighting split over final circuits (9.2.2), bilge pump sources (11.2.1.1), navigation lights (18.1), radio supply and recharge (17.1.2, 17.3.6), three-hour endurance of radio and navigation supplies (9.7.2.1, 9.7.3.1), and operation outside daylight against the area category (3.10.1, Appendix 1);
- shows a checklist of the requirements a schematic cannot show (battery stowage and ventilation, cable routing, kill cord, bilge alarms, lamps, radio survey and so on), filtered to what applies to the vessel, with a tick and a note per item saved in the project.

Section 9 of the Code is goal-based and sets no cable sizing, voltage drop or circuit protection rules of its own. Those come from the standards MIN 698 lists against clause 9.1.1 (BS EN ISO 13297, the BMEEA Code of Practice, BS EN 60092-507), which the rest of the tool applies. Radio carriage (Table 17.2.1) and the night-operation matrix (Appendix 1, Figure A1.1) must be read from the Code itself.

Verbatim extracts of every clause used are in `docs/reference/workboat-code-ed3/`, taken from the PDF published 22 January 2025 and MIN 698 Amendment 2. Check GOV.UK for later amendments before relying on them.

## Running it

```bash
npm install
npm run dev        # development server
npm test           # calculation engine tests
npm run build      # production build in dist/
```

The included GitHub Actions workflow builds and deploys to GitHub Pages on every push to `main`. Enable Pages with the "GitHub Actions" source in the repository settings.

## How the calculations work

- `src/calc/network.ts` builds a port-level graph of the design: every terminal is a vertex; cables and the internal links inside components (busbar studs, breaker in/out, panel feeds) are edges. Loads and charge sources are traced to their battery or AC source through this graph.
- `src/calc/analysis.ts` allocates currents to cables, sizes them, iterates on voltage drop, builds the bank and AC source analysis and produces the check list.
- `src/data/cableTables.ts` holds the current-carrying capacity table by insulation grade, the bundling and ambient temperature factors, and the conductor colour conventions. **These are seeded from published UK tables and must be verified against the licensed text of the standard chosen for the project before a design is issued.** They live in one file so they can be reviewed and corrected in one place.

## Project structure

```
src/model       data model, component catalogue, rulebooks, demo project
src/data        cable rating tables
src/calc        network graph, analysis engine and Workboat Code rule set (with tests)
docs/reference  source extracts of the codes the rule sets are built from
src/store       project state, undo/redo, autosave
src/ui          schematic editor, inspector and the analysis views
src/export      SVG and PNG export
```

## Roadmap

- PDF drawing sheets (A3/A4 with title block, revision table and cable schedule)
- Cable schedule and bill of materials export to Excel/CSV
- DXF export for the yard's CAD
- Multiple sheets per project and hierarchical panels
- Component library with manufacturer part numbers
