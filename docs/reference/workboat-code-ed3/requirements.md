# Workboat Code Edition 3 – digest of checkable electrical requirements

Contains public sector information licensed under the Open Government Licence v3.0.

This file is a **paraphrased digest**, written for encoding as a rule set. It is not Code text. The authoritative wording is the clause itself, quoted verbatim in `electrical.md` (Section 9) or `related.md` (everything else; the section number of `related.md` is given). If a digest line and the quoted clause disagree, the clause wins.

## How to read the tables

- **Clause** – clause number in *The Workboat Code Edition 3* (PDF dated 22 January 2025). Annex clauses restart their numbering, so they are written "Annex 1, 2.4.10" and so on.
- **Requirement** – one sentence, paraphrased.
- **Conditions** – area category, length, vessel type, new/existing, open boat/RIB, or "all vessels". "Transitional" means the clause named gives existing vessels until their next renewal examination or three years after 13 December 2023, whichever is later; the certificating code the vessel is transitioning from is as stated in that clause.
- **Schematic?** – whether compliance can be verified from a wiring schematic alone:
  - **yes** – the schematic shows it (a device, a connection, a separate circuit or source);
  - **partly** – the schematic shows the arrangement but not the whole requirement (it also needs a calculation, a rating, a location or a physical check);
  - **no – checklist only** – physical installation, location, operation or documentation; needs a tick-box, not a drawing check.
- **10 m RIB** – whether the item applies to a 10 m rigid inflatable boat certificated as an ordinary manned workboat (see the assumptions in "What applies to a 10 m RIB" below): **applies**, **conditional** (with the condition), or **n/a**.
- **Quoted in** – `E` = `electrical.md`; `R§n` = `related.md`, section n.

Judgements in the "Schematic?" and "10 m RIB" columns are the editor's, not the Code's.

## A. General, earthing, lighting (Section 9.1–9.2)

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 1 | 9.1.1 | Electrical equipment and its installation must be suitable for a marine environment and meet the standard(s) listed in MIN 698. | All vessels. | partly (equipment standards/ratings can be annotated; installation quality cannot be seen) | applies | E; MIN 698 list in R§19 |
| 2 | 9.1.2 | The installation must be earthed and bonded so that the vessel and persons on board are protected against electrical hazards. | All vessels. | partly (earth and bonding conductors shown; effectiveness not) | applies | E |
| 3 | 9.1.3 | Exposed non-current-carrying conductive parts of fixed and portable equipment that could become live under fault must be connected to earth, unless supplied at not more than 50 V d.c. / 50 V r.m.s. (without auto-transformers), or at not more than 250 V from a safety isolating transformer feeding one device, or of double-insulated (Class II) construction. | All vessels; the three exemptions are in 9.1.3.1–.3. | partly (system voltage and protective-earth connections of fixed equipment are visible; portable and Class II equipment are not) | applies (a 12 V or 24 V d.c. system falls within the 50 V exemption; any a.c. system above 50 V does not) | E |
| 4 | 9.2.1 | An electric lighting system must give an appropriate level of light to all enclosed accommodation and working spaces. | All vessels having such spaces. | partly (lighting circuits shown; light level not) | conditional – only if the boat has enclosed accommodation or working spaces | E |
| 5 | 9.2.2 | Lighting in accommodation and working spaces must be split over different final circuits so that one circuit failure does not remove all light. | New vessels; existing vessels by the transitional date (9.2.3). | yes | conditional – as item 4 | E |
| 6 | 9.2.4 | Lighting design and placement must preserve the night vision of navigation watchkeepers. | All vessels. | no – checklist only | applies | E |
| 7 | 9.2.5 | An appropriate level of light must be provided for deck areas used for deck operations at night. | Vessels carrying out deck operations at night. | partly (deck-light circuits shown; light level not) | conditional – night deck operations | E |

## B. Batteries (Section 9.3)

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 8 | 9.3.1.1 | Battery systems, including any back-up battery system, must satisfy the designed electrical requirements of the vessel. | All vessels. | partly (batteries and loads shown; adequacy needs a load/capacity calculation) | applies | E |
| 9 | 9.3.1.2 | Battery terminals must be protected from contact with metallic objects. | All vessels. | no – checklist only | applies | E |
| 10 | 9.3.1.3 | Every battery charging system must have circuitry preventing overcharging and over-voltage, and a charge indicator. | New vessels; existing vessels by the transitional date (9.3.1.4). | partly (charger/regulator and indicator shown; their function is a device property) | applies | E |
| 11 | 9.3.1.5 | All back-up batteries must be fully charged before departure. | All vessels with back-up batteries; operational. | no – checklist only | applies | E |
| 12 | 9.3.1.6 | A battery disconnect switch must be provided that isolates all non-earthed poles simultaneously. | All vessels. | yes | applies | E |
| 13 | 9.3.2.1 | Batteries must be firmly secured and located where they are not likely to flood in normal operation or after minor damage. | All vessels. | no – checklist only | applies | E |
| 14 | 9.3.2.2 | Ventilated batteries must be installed with drip trays to collect electrolyte spillage. | Vessels with ventilated (vented) batteries. | no – checklist only | conditional – vented batteries | E |
| 15 | 9.3.2.3 | Where dangerous gases can occur in the battery stowage space it must be ventilated, with air supplied below the top of the batteries and exhausted from the highest point direct to open air, arranged so gases cannot re-enter. | Where dangerous gases are possible; new vessels; existing vessels by the transitional date (9.3.2.5). | no – checklist only | conditional – gassing possible in the stowage space | E |
| 16 | 9.3.2.4 | Battery installation and ventilation arrangements must follow national and recognised Classification Society standards appropriate for battery installations. | New vessels; existing vessels by the transitional date (9.3.2.5). | no – checklist only | applies | E |

## C. Cables, hazardous spaces, lightning (Section 9.4–9.6 and related)

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 17 | 9.4.1 | Cables must be located so that they are protected from degradation, avoid damaging surfaces, are protected from chafe where they pass through hull structure or storage spaces, and minimise electromagnetic interference. | New vessels; existing vessels by the transitional date (9.4.2). | no – checklist only | applies | E |
| 18 | 9.5.1 | Electrical equipment installed in a space with a risk of explosion must comply with a standard for prevention of ignition of a flammable atmosphere. | Vessels with such spaces. | partly (equipment in the space and its protection type can be annotated) | conditional – e.g. petrol, LPG or battery-gas spaces | E |
| 19 | 9.5.2 | Lighting in hazardous spaces must have two or more sub-circuits. | Vessels with hazardous spaces; existing vessels by the transitional date (9.5.5). | yes | conditional – hazardous space that is lit | E |
| 20 | 9.5.3 | Where cables pass through bulkheads or decks separating hazardous and non-hazardous spaces, the integrity of the bulkhead or deck must not be compromised. | Vessels with hazardous spaces; existing vessels by the transitional date (9.5.5). | no – checklist only | conditional | E |
| 21 | 9.5.4 | Cables must not, where practicable, pass through hazardous spaces unless they power equipment in the space or run in gas-tight metal pipework. | Vessels with hazardous spaces. | no – checklist only (routing) | conditional | E |
| 22 | 9.6.1 | Where a considerable risk of lightning strike is identified, suitable lightning protection must be fitted. | Risk-based; existing vessels by the transitional date (9.6.2). | partly (a down-conductor/earth can be shown) | conditional – risk identified | E; R§19 (ISO/TR 10134) |
| 23 | 8.10.2 | Hazardous spaces must be continuously ventilated by means appropriate to the space. | Vessels with hazardous spaces. | partly (a ventilation fan circuit, if mechanical) | conditional | R§14 |
| 24 | 8.14.1 (.2.3, .2.4, .2.5) | Where pipes carrying flammable liquids or gases pass through accommodation and have joints, the conditions include accessible pump stops or tank isolation for pipes under a pressure head, a ventilated and drained vapour-proof enclosure or cofferdam around pumps and piping below a false floor with leakage indication giving an audible alarm and Ex-rated fans if mechanically ventilated, and hydrocarbon gas/vapour detection in that enclosure. | Only where such pipes unavoidably pass through accommodation spaces and are permitted case by case; existing vessels from MGN 280 or the Brown Code by the transitional date (8.14.2). | partly (pump stops, alarm, fan and detector circuits shown) | conditional – unlikely on an open RIB | R§14 |
| 25 | 29.6.1 | Electrical equipment in areas where dangerous goods are carried must be certified to an appropriate standard for those goods or be securely isolated during carriage. | Vessels carrying dangerous goods. | partly (means of isolation shown) | conditional – dangerous goods carried | R§14 |
| 26 | Appendix 2A, 2.5 | Electrical equipment in LPG cylinder lockers must be certified to a recognised standard for a potentially explosive atmosphere. | Vessels with an LPG installation. | partly | conditional – LPG fitted | R§14 |

## D. Emergency lighting and emergency supplies (Section 9.7 and related)

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 27 | 9.7.1.1 | Where general lighting comes from a centralised electrical system, an alternative source of lighting must be provided by an emergency power supply or an independent light source. | Vessels whose general lighting is from a centralised system. | partly (an emergency-supplied lighting circuit is visible; independent light sources such as torches are not) | conditional – centralised general lighting fitted | E |
| 28 | 9.7.1.2 | The alternative lighting must be sufficient for continued safe operation in an emergency, for mustering and evacuation, and for rescuing persons from the water. | As item 27. | no – checklist only | conditional – as item 27 | E |
| 29 | 9.7.2.1 | An emergency power supply to fixed radio equipment, where installed, must be designed to power the equipment for at least 3 hours after failure of the main supply. | Where such a supply is installed; otherwise 9.7.2.2 recommends meeting it by next renewal or three years after entry into force. | partly (separate source and changeover shown; 3-hour duration needs a capacity calculation) | conditional – where installed; otherwise recommended | E |
| 30 | 9.7.3.1 | Emergency power supplies to navigation lights and navigation equipment, where installed, must be designed to power them for at least 3 hours after failure of the main supply. | Where such supplies are installed; otherwise 9.7.3.2 recommends meeting it. | partly (as item 29) | conditional – where installed; otherwise recommended | E |
| 31 | 21A.2.8 | An electric lighting system must light all enclosed accommodation spaces adequately. | Falls under 21A.2, "All Vessels at Sea for More Than 24 Hours" (vessels to which the MLC does not apply). | partly | n/a unless at sea more than 24 hours with enclosed accommodation | R§8 |
| 32 | 14.6.1 | A general alarm must be fitted where the vessel ".1 is operating in area categories of operation 0, 1 or 2; and .2 is carrying 16 or more persons on board; or .3 has total installed power (propulsion and electrical generation) greater than 750 kW". | As printed; the "and … or" grouping is not resolved by the text. | yes (if fitted) | conditional – check persons carried and installed power | R§8 |
| 33 | 14.6.2 | A general alarm must be audible in all parts of the vessel. | Where a general alarm is required. | partly (sounders shown; audibility not) | conditional | R§8 |

## E. Machinery: starting, stopping, independence

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 34 | 8.1.3 | Where there are multiple engine spaces they must be totally independent systems, including separate fuel, control and electrical systems. | Vessels with multiple engine spaces; an existing vessel from MGN 280 or the Brown Code that cannot practicably comply may have alternative arrangements accepted. | yes (separate electrical systems per engine space) | conditional – only if the boat has more than one engine space | R§4; definition of "Totally independent system" in R§3 |
| 35 | 8.8.1 | The engine must be started by mechanical, air, hand or electric (with independent batteries) means, or by an equally effective means accepted by the Certifying Authority. | All vessels. | yes | applies | R§4 |
| 36 | 8.8.2 | Where a battery is the sole means of starting, a back-up battery and a charging facility must be available. | Vessels whose only means of starting is by battery. | yes | conditional – battery is the only means of starting (usual with electric-start engines) | R§4 |
| 37 | 8.8.2 | Both batteries must be connected to the starter motor through a change-over switch. | As item 36. | yes | conditional – as item 36 | R§4 |
| 38 | 8.8.2 | The two batteries must not discharge in parallel, and must be linked by an emergency link isolator or other cross-connection so an engine can be started with a flat battery. | As item 36. | yes | conditional – as item 36 | R§4 |
| 39 | 8.9.1 | A kill cord must be fitted, attached to the helmsperson and used whenever the engine is running and in gear. | Inflatable boats, RIBs, boats with a buoyant collar, open boats, and any other vessel where the helmsperson may fall overboard. | partly (kill switch in the engine stop/ignition circuit is visible; its use is operational) | applies (named vessel type) | R§3 |
| 40 | 8.9.2 | Either a spare kill cord must be carried, or the kill system must be capable of override, or a sprung-loaded throttle returning to idle is fitted in lieu of 8.9.1. | As item 39; alternatives may be accepted under 8.9.3. | partly (an override is visible; a spare cord is not) | applies | R§3 |
| 41 | 8.3.2 | A hybrid propulsion system must, where practicable, have no single point of failure and must provide power after failure of either the engine or the electric motor. | Battery-hybrid vessels only. | partly | conditional – hybrid only | R§4 |
| 42 | 8.5.2 | The propulsion battery of a hybrid or electric outboard must be of a type suitable for marine use. | Hybrid or electric outboards. | no – checklist only | conditional – electric/hybrid outboard | R§4 |
| 43 | 15.1.1.4 | Machinery-space fans, fans feeding the machinery space, fuel and oil transfer pumps, centrifuges and other fire-accelerating equipment must be capable of being stopped from outside, or remotely to, the machinery space. | Vessels with a machinery space; existing vessels, where practicable, by the transitional dates in 15.1.1.5 and 15.1.1.6. | yes (remote stop circuits) | conditional – machinery space with such equipment | R§4 |
| 44 | 15.1.1.7 | Systems with automatic fans that stop in the event of fire must have a manual override. | Where such systems are fitted; existing vessels, where practicable, by the transitional dates in 15.1.1.5 and 15.1.1.8. | yes | conditional | R§4 |
| 45 | 8.10.3 | A remotely operated fuel shut-off must have a manual override. | Where the means of closure is remotely operated. | partly | conditional | R§4 |

## F. Bilge pumps and bilge alarms

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 46 | 11.2.1.1 | Each separate space must have at least one hand bilge pump and one engine-driven or independently powered bilge pump; if two powered pumps are provided they must be powered by independent sources. | All vessels, except open boats, RIBs, inflatable boats and boats with a buoyant collar under 6 m in area category 6 (11.2.1.2). | partly (powered pumps and their sources shown; hand pump and coverage of spaces not) | applies (10 m is over the 6 m limit of the 11.2.1.2 relaxation; 11.2.3.2 adds a bailer or 10-litre bucket) | R§5; R§3 |
| 47 | 11.1.6 | A space containing potential pollutants must not have an auto-start bilge pump. | New vessels; existing vessels by the transitional date (11.1.7). | yes (automatic/float-switch control visible) | conditional – spaces with potential pollutants (e.g. an engine space) | R§5 |
| 48 | 11.3.1 | A bilge alarm must be fitted in any watertight compartment containing propulsion machinery, and in any other compartment where bilge water may accumulate or ingress may not readily be seen. | All vessels; existing vessels from the Brown Code by the transitional date (11.3.2). | partly (alarm sensors shown; whether every such compartment is covered needs the compartment list) | conditional – depends on the boat's compartments | R§5 |
| 49 | 11.3.3 | A bilge alarm must be audible at the control position(s) in all anticipated weather and operating conditions. | Where a bilge alarm is fitted. | partly (sounder location shown; audibility not) | conditional – as item 48 | R§5 |
| 50 | 11.3.3 | Where more than one bilge alarm is fitted, a visual alarm indication must also be visible at the control position(s). | Manned vessels with more than one bilge alarm. | yes | conditional – more than one bilge alarm | R§5 |

## G. Navigation lights, signalling lamp, searchlight, compass light

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 51 | 18.1 | The vessel must comply with the Merchant Shipping (Distress Signals and Prevention of Collisions) Regulations 1996 (navigation lights, shapes, sound signals). | All vessels; equivalence possible under 18.2. | partly (light circuits and switching shown; positions, arcs and ranges not) | applies (Table 18.4, which summarises lights by length, did not extract reliably – see R§6; heights on a RIB are measured from the top of the collar or tubes, note d) | R§6 |
| 52 | 14.12.1 | A waterproof electric signalling lamp and a searchlight, or a portable daylight signalling lamp with searchlight capability, must be provided. | Area categories 0, 1, 2, 3 or 5. | partly (a fixed searchlight circuit is visible; portable lamps are not) | conditional – area category 2, 3 or 5 | R§7 |
| 53 | 19.4.1 | A waterproof electric lamp suitable for signalling must be carried. | All vessels. | no – checklist only | applies | R§7 |
| 54 | 19.2.7 | A compass light must be fitted. | Area categories 0, 1, 2, 3 or 5. | yes | conditional – area category 2, 3 or 5 | R§7 |
| 55 | Section 27, entry keyed "14.12" | A permanently mounted searchlight must be able to illuminate the pilot boat's side at the pilot ladder or the sea around the boat. | Pilot boats only. | yes | n/a (not a pilot boat) | R§7 |

## H. Fire detection and fire-related circuits

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 56 | 15.6.2.1 | Fire detectors complying with EN 54 must be fitted in machinery spaces, accommodation spaces, spaces with open flame, gas or liquid fuel appliances, areas of concentrated electrical equipment, and other areas the Certifying Authority identifies. | All vessels having such spaces. | partly (detectors and their zones shown; coverage needs the space list) | conditional – only where such spaces or areas exist | R§9 |
| 57 | 15.6.2.3 | A fitted fire detector must be audible from the space concerned, the accommodation and the control position(s), with doors closed and machinery running. | Where fire detection is fitted. | partly (sounders shown; audibility not) | conditional | R§9 |
| 58 | 15.6.2.4 | Machinery-space fire detectors must detect smoke and heat, or flame. | Vessels with a machinery space. | partly (detector type can be annotated) | conditional | R§9 |
| 59 | 15.6.3.1, 15.6.3.3 | Carbon monoxide detectors must be fitted where open flame, gas or liquid fuel appliances are in or next to accommodation, and in spaces where exhaust gases may accumulate after an exhaust leak. | Vessels with such appliances or spaces. | partly | conditional | R§9 |
| 60 | 15.6.4.1 | A hydrocarbon gas detector and alarm, designed to a standard for electrical equipment in hazardous areas, must be fitted in any space containing gas appliances or where flammable gas may leak or accumulate. | Vessels with such spaces. | partly | conditional | R§9 |
| 61 | 16.4.1.6 | Where the fixed fire-extinguishing system activates automatically, or its cylinders are inside the machinery space, a visual alarm must show outside the machinery space and at the control position(s) during discharge. | Vessels with such a system; existing vessels by the transitional date (16.4.1.7). | yes | conditional – fixed system fitted | R§9 |
| 62 | 15.8.2 | The fire control and safety plan must show, among other things, the location of fire detectors and the location and means of control of systems to be shut down in a fire. | All vessels (15.8.1). | no – checklist only (a separate plan) | applies | R§9 |

## I. Radio and navigation equipment supply

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 63 | 17.1.2 | A continuously available GMDSS communication system must be fitted, including ship-to-shore distress alerting by two independent means. | All vessels; exceptions for area categories 4, 5, 6 in 17.1.3. | partly (radio equipment shown as loads) | applies | R§10 |
| 64 | 17.2.1 | Radio equipment must at least meet Table 17.2.1 for the GMDSS sea area and area category. | All vessels; existing vessels by the transitional date (17.2.3). | no – checklist only | applies – **Table 17.2.1 did not survive extraction; take the carriage list from PDF p. 136** | R§10 |
| 65 | 17.3.6 | Where batteries supply the radio equipment, an alternative supply must be provided: either charging facilities able to recharge the batteries to the required minimum capacity within 10 hours, or a back-up battery with capacity for the voyage. | Radio equipment supplied from batteries. | partly (charging source or second battery shown; 10-hour recharge and capacity need calculation) | applies (radio on a RIB is battery-supplied) | R§10 |
| 66 | 17.3.7 | The battery supply to the radio must be located where it is not likely to flood, and arranged so that communications are, as far as practicable, not interrupted in adverse conditions. | As item 65. | no – checklist only | applies | R§10 |
| 67 | 17.3.8 | When fully charged, the batteries must provide at least the minimum required hours of operation of the GMDSS installation (the clause states no figure; 9.7.2.1 gives 3 hours for an installed emergency supply). | As item 65. | partly (needs a capacity calculation) | applies | R§10; E |
| 68 | 17.4.7 | Charging facilities or spare batteries must give at least 8 hours of portable VHF operation at all times. | All vessels (a portable VHF DSC is required by 17.4.1). | partly (a charging outlet may be shown) | applies | R§10 |
| 69 | 17.3.3 | Radio installations must be located to aid operational availability and be protected against damage. | All vessels. | no – checklist only | applies | R§10 |
| 70 | 17.10.1 | A vessel fitted with GMDSS radio equipment must have its radio installation surveyed every 5 years by an authorised organisation. | Vessels with GMDSS radio equipment. | no – checklist only | applies | R§10; R§16 |
| 71 | 19.2.2 | An alternative to the magnetic compass (e.g. a transmitting magnetic heading device) must, among other things, be independent of the vessel's main power supply. | Only where an alternative to 19.2.1 is used, with Certifying Authority approval. | yes | conditional – alternative heading device used | R§8 |
| 72 | 19.2.4 (.4) | The magnetic compass must be adjusted when electrical or magnetic equipment close to it is added, removed or altered. | All vessels with a magnetic compass. | no – checklist only | applies | R§10 |
| 73 | 19.5.1 | An echo sounder, or other effective means of measuring depth, must be fitted. | All vessels. | partly (shown as a load if electronic) | applies | R§10 |
| 74 | 19.7.1 | An electronic position-fixing system, a distance log (unless the position-fixing system gives distance), a 3 cm radar, and an AIS transceiver must be fitted, with a transmitting heading device if the radar has automatic target tracking. | Area categories 0, 1 or 2; existing vessels from MGN 280 or the Brown Code by the transitional date (19.7.2). | partly (equipment shown as loads) | conditional – area category 2 only (and see items 133–135 for RIB area limits) | R§10 |

## J. Documentation, modification and survey

| # | Clause | Requirement | Conditions | Schematic? | 10 m RIB | Quoted in |
|---|---|---|---|---|---|---|
| 75 | 3.8.2 | The vessel must be maintained, equipped and operated as documented in the SWB2, and any proposed change must be agreed in writing with the Certifying Authority before it is made. | All certificated vessels. | no – checklist only | applies | R§15 |
| 76 | 4.1.3 | The valid Certificate and an up-to-date signed SWB2 must be kept on board, or ashore where that is not practicable. | All certificated vessels. | no – checklist only | applies | R§15 |
| 77 | 3.5.5 | When an existing vessel has new equipment installed or is modified, the Code's requirements relevant to the change apply as far as practicable. | Existing vessels. | no – checklist only | conditional – existing boat being modified | R§1 |
| 78 | 3.14.2 | A new risk assessment is required when the area category changes, the vessel is converted, or an additional piece of equipment is fitted. | All vessels. | no – checklist only | applies | R§15 |
| 79 | 3.13.2 | Equipment additional to the Code minimum that is relied on for safety must be operational, or be repaired, removed, or marked inoperative and secured. | All vessels. | no – checklist only | applies | R§15 |

The Code has no clause requiring electrical drawings or schematics to be submitted or carried (see `related.md`, sections 15 and 20).

## K. Battery propulsion – Annex 1 (lithium-ion or lead-acid batteries used as a source of power for propulsion)

These items apply **only** to battery-electric or battery-hybrid vessels. For a 10 m RIB they are all **conditional on battery propulsion** and "n/a" otherwise; the column is therefore omitted. All are quoted in `related.md`, section 11. MGN 550 (`lithium.md`) is to be read with them.

| # | Clause (Annex 1) | Requirement | Conditions | Schematic? |
|---|---|---|---|---|
| 80 | 1.1.4 | Any failure or fault in a battery ventilation system must raise an audible and visual alarm at the control position(s). | Battery boxes/rooms with a ventilation system. | yes |
| 81 | 1.1.6, 3.1.1 | Propulsion batteries must be in a battery box or a dedicated battery room (A0 fire integrity), adequately ventilated. | All battery-propelled vessels. | no – checklist only |
| 82 | 1.1.7 | A power-driven ventilator must be connected to a back-up power source that takes over automatically if the primary source fails. | Where active ventilation is fitted. | yes |
| 83 | 1.2.2 | Ventilators and fans in or feeding battery boxes and rooms must be Ex-rated and of non-static, corrosion-resistant construction. | Where fitted. | partly (rating can be annotated) |
| 84 | 1.2.4 | Back-up batteries powering active ventilators must not be stored in the area they ventilate. | Where fitted. | no – checklist only |
| 85 | 1.3.2, 1.3.3 | A battery room must have active ventilation, and a battery box or room must have at least 6 air changes per hour. | Battery rooms (1.3.2); boxes and rooms (1.3.3). | no – checklist only |
| 86 | 1.3.4 | Ventilators must stop automatically if fire is detected, except when an explosive atmosphere is present. | Where ventilators are fitted. | partly (interlock with fire and gas detection) |
| 87 | 2.2.1 | A risk assessment covering, among other things, batteries, BMS, charging system, fuses and cables, switchgear, alarms and shutdowns must be submitted through the Certifying Authority to the Administration for approval. | Newbuilds (by the manufacturer) and retrofits (by the owner/operator). | no – checklist only |
| 88 | 2.2.2, 2.2.3 | Batteries must comply with, and propulsion batteries be tested at cell, module and system level to, a standard recognised in MIN 698. | All battery-propelled vessels. | partly (standard can be annotated) |
| 89 | 2.3.3 | Fuses, cables and circuit breakers must comply with a standard recognised in MIN 698. | All battery-propelled vessels. | partly |
| 90 | 2.3.5 | Batteries and their connections must have ingress protection of at least IP44, appropriate to location and risk. | All battery-propelled vessels. | partly |
| 91 | 2.3.7 | The batteries must be capable of being isolated from outside, or remotely to, the battery box or room. | All battery-propelled vessels. | yes |
| 92 | 2.3.8 | Lead-acid propulsion batteries must also meet 9.3.1.2, 9.3.1.5 and 9.3.2 of the Code. | Lead-acid propulsion batteries. | no – checklist only |
| 93 | 2.4.3 | Batteries and the BMS must be located where they are not likely to flood in normal operation or after minor damage. | All battery-propelled vessels. | no – checklist only |
| 94 | 2.4.10 | There must be means to isolate a battery fully and at pack level for maintenance or fault, with a lock-off or equivalent against reactivation. | All battery-propelled vessels. | yes |
| 95 | 2.4.11 | Outgoing circuits from batteries must have switchgear or equivalent means of electrical isolation. | All battery-propelled vessels. | yes |
| 96 | 2.4.12 | An emergency power-off circuit must allow isolation and remote stopping of the batteries from outside, or remotely to, the battery box or room. | All battery-propelled vessels. | yes |
| 97 | 2.5.2 | Replacement propulsion batteries must be of an equivalent type and compatible, and new and old batteries must not be connected in parallel. | On replacement. | partly |
| 98 | 2.6.3 | Only electrical equipment needed for operation or for lighting the space may be installed in battery boxes, battery rooms or their exhaust ducts, and it must be Ex-rated and IIC certified. | All battery-propelled vessels, unless 2.6.5 (safe co-location under 2.4.2) applies. | partly |
| 99 | 2.6.6 | Light fittings in a battery box or room must be protected against sparking and isolated if the protection fails. | Where fitted. | partly |
| 100 | 2.6.9 | The ambient temperature of the battery box or room must be monitored by the BMS/EMS/PMS and displayed at the control position(s). | All battery-propelled vessels. | yes |
| 101 | 2.8.1 | Where batteries are the sole means of starting the propulsion system, a spare battery for starting and charging facilities for it must be provided. | Battery-only starting. | yes |
| 102 | 2.9.1 | A Battery Management System, a Power Management System and an Energy Management System must be installed, with details submitted through the Certifying Authority for approval. | All battery-propelled vessels. | partly (presence shown; approval is documentary) |
| 103 | 2.9.2 | The BMS must detect, monitor, respond to and alarm on voltage and temperature at cell, module and system level and current at string level. | All battery-propelled vessels. | partly |
| 104 | 2.9.3 | The BMS must calculate and display state of charge and state of health at key locations including the control position(s). | All battery-propelled vessels. | partly |
| 105 | 2.9.4 | An alarm must be given at the control position(s) for each of the eight conditions listed (loss of BMS–EMS/PMS communication, BMS failure, cooling fault, pack disconnected, derated operation, low charge, high ambient temperature, explosive gas). | All battery-propelled vessels. | partly |
| 106 | 2.9.12 | The BMS must have a back-up source of power. | All battery-propelled vessels. | yes |
| 107 | 2.10.6 | Battery charging systems must have overcurrent and overcharge protection and must communicate constantly with, and stay within the limits set by, the BMS. | All battery-propelled vessels. | partly |
| 108 | 2.11.2, 2.11.3 | Charging points must be high enough above deck to prevent downflooding when heeled, capped watertight when not in use, of non-sparking materials, and (hybrid vessels) not adjacent to a ventilation or exhaust vent. | Vessels charged from shore mains. | no – checklist only |
| 109 | 2.11.4 | The charging system must be within the high voltage interlock loop, and a break in the loop must stop charging and isolate the charger from the battery terminals. | Vessels charged from shore mains. | yes |
| 110 | 2.11.5 | A voltmeter and a current meter must be installed to monitor charging from shore mains. | Vessels charged from shore mains. | yes |
| 111 | 2.13.3 | Audible and visual alarms must operate at the control position(s) if the battery cooling system fails or faults, including high coolant temperature or reduced flow. | Where a cooling system is installed. | yes |
| 112 | 3.2.1 | Battery rooms, battery boxes or spaces containing a battery box must have smoke, heat and flame detectors giving audible and visual alarms in the space and at the control position(s). | All battery-propelled vessels. | partly |
| 113 | 3.2.2 | Where the risk assessment shows explosive gas could reach the LEL, gas detectors must be fitted; at 60% of the LEL a lithium-ion battery must be automatically disconnected and all electrical circuits in the space de-energised, with alarms (lead-acid: alarms). | Where the risk assessment so determines. | partly (trip and alarm circuits shown) |
| 114 | 3.4.4 | A powered fixed fire suppression system must be supplied from both main and emergency power, and the emergency source must not be in the space it serves. | Where the suppression system is powered. | yes |
| 115 | 3.4.6 | Control and power for the fixed fire suppression system must be outside the battery box or room. | Where applicable. | partly |

## L. Remotely Operated Unmanned Vessels – Annex 2 (ROUVs only; n/a to a manned RIB)

All quoted in `related.md`, section 17 (11.3.4 also in section 5).

| # | Clause | Requirement | Schematic? |
|---|---|---|---|
| 116 | Annex 2, 3.1.1 | All bilge pumps must be power driven and automatic starting, with alarms audible and visible at the control position(s). | yes |
| 117 | 11.3.4 | Every bilge alarm fitted must have a visual indication replicated at the control position(s). | yes |
| 118 | Annex 2, 3.3.9 | Emergency power and back-up critical equipment must be separate from main systems, above the damage waterline and protected from fire. | partly |
| 119 | Annex 2, 5.1.2 | A back-up power supply must be available to the heading equipment required by 5.1.1 if the main electrical supply fails. | yes |
| 120 | Annex 2, 7.3.2 | The Remote Operation Centre must have an emergency source of power able at least to power all critical equipment or put the vessel into a safe state. | yes |
| 121 | Annex 2, 7.8.2 | Critical equipment must have primary and emergency power supplies, with a testing and maintenance programme for the emergency supplies. | yes |
| 122 | Annex 2, 7.9.1 | The system that puts the vessel into a safe state on loss of contact must be connected to a primary and a secondary power source. | yes |
| 123 | Annex 2, 8.5.2 | At least three hours of back-up power must be provided for critical systems. | partly (duration needs calculation) |

## M. Police boats – Annex 3 (police boats only; n/a to a non-police RIB)

All quoted in `related.md`, section 18. These are the only circuit-protection rules stated anywhere in the document; they do not bind other workboats, for which 9.1.1 and the MIN 698 standards govern.

| # | Clause | Requirement | Schematic? |
|---|---|---|---|
| 124 | Annex 3, 8.1.1 | Fuses must not be installed in an earthed conductor. | yes |
| 125 | Annex 3, 8.1.2 | Where a single outboard has in-line fuses, procedures must exist to start the engine if a fuse is damaged. | no – checklist only |
| 126 | Annex 3, 8.1.3 | All circuits except the battery-to-starter main supply and electrically driven steering motors must have overload and short-circuit protection, with the device rating not exceeding the conductor's rated current capacity. | yes (with conductor ratings) |
| 127 | Annex 3, 8.1.4 | Steering circuits whose loss would cause steering failure must have an overload alarm instead of overload protection (except auto-pilot motors), and all circuits must have short-circuit protection. | yes |
| 128 | Annex 3, 8.3.1 | Cables without electrical protection must be as short as possible and "short-circuit proofed". | partly |
| 129 | Annex 3, 13.5.2 | Navigation lights and navigation equipment must have a 3-hour emergency supply, or two independent battery installations, or individual battery-powered lights and hand-held GPS. | yes |
| 130 | Annex 3, 19.2.3 | With electric starting, each engine must have its own independent battery with change-over switches allowing either engine to start from either battery, and charging for all batteries. | yes |
| 131 | Annex 3, 20.1.3 (.1) | A police RIB, open boat or boat with a buoyant collar in area category 3 or 5 operating at sea outside daylight must have twin engines with totally independent systems. | yes |
| 132 | Annex 3, 22.3.6, 22.3.7 | On a police personal watercraft all switches, accessories and harnesses must be sealed and fused, and a battery charging system fitted. | partly |

## What applies to a 10 m RIB

Assumptions made for this section (editor's): a manned rigid inflatable boat as defined in the Code, 10 m in length measured as the definition of "Length" requires for RIBs (foremost to aftermost part of the tube or collar); certificated as a workboat; not a police boat, pilot boat, ROUV or tender; conventional (non-battery) propulsion. Change any assumption and the list changes.

### Where it may operate (not electrical, but it sets the conditions above)

| # | Clause | Requirement | Quoted in |
|---|---|---|---|
| 133 | 5.9.2.4 | A RIB may be certified for area category 2 only with permanent enclosed accommodation for all persons on board and a steering position inside it. | R§3 |
| 134 | 5.9.2.5, 5.9.2.6 | A RIB may be certified for area category 3 only with a substantial enclosure approved by the Certifying Authority, or, without one, by complying with Appendix 1. | R§3 |
| 135 | Appendix 1, 1.1–1.2 and Figure A1.1 | Operation of a RIB or open boat without a permanent substantial enclosure outside daylight in area category 3 or 5 needs an "Area Category 3 Restricted" endorsement with the conditions of Figure A1.1. **Figure A1.1 (p. 200) did not survive extraction; among its cells is "a secondary means of propulsion with totally independent systems" – read the applicable cell from the PDF.** | R§3 |

5.9.2 and 5.9.3 make provision for RIBs in area categories 2 to 6 only (their headings name categories 2 or 3, and 4, 5 and 6).

### Items that apply to every such RIB

1, 2, 3, 6, 8, 9, 10, 11, 12, 13, 16, 17 (Section 9 general, batteries, cables); 35, 36, 37, 38 (starting; 36–38 where a battery is the only means of starting); 39, 40 (kill cord – RIBs are named in 8.9); 46 (bilge pumps: the under-6 m relaxation does not reach a 10 m boat); 51, 53 (navigation lights; signalling lamp); 62 (fire control and safety plan); 63–70 (radio: equipment per Table 17.2.1, battery supply, portable VHF charging, radio survey); 72, 73 (compass adjustment; echo sounder); 75, 76, 78, 79 (documentation).

### Items that apply depending on area category

- Area category 2, 3 or 5: 52 (searchlight and signalling lamp), 54 (compass light).
- Area category 2 only: 74 (position fixing, log, radar, AIS).
- Outside daylight in area category 3 or 5 without a substantial enclosure: 135.

### Items that apply only if the feature is fitted

- Enclosed accommodation or working spaces: 4, 5, 27, 28 (lighting; alternative lighting where general lighting is centralised).
- Night deck operations: 7.
- Vented batteries / gassing: 14, 15.
- Hazardous spaces, LPG, dangerous goods: 18–21, 23–26.
- Lightning risk identified: 22.
- Installed emergency supplies to radio or navigation lights/equipment: 29, 30 (otherwise recommended only).
- 16 or more persons or more than 750 kW (see the wording): 32, 33.
- More than one engine space: 34.
- Machinery space with fans or fuel pumps, or automatic fans: 43, 44; remotely operated fuel shut-off: 45.
- Compartments where bilge water can collect unseen, or a watertight machinery compartment: 47–50.
- Spaces listed in 15.6.2.1, fuel-burning appliances, gas appliances: 56–60; fixed fire-extinguishing system: 61.
- Alternative heading device: 71.
- Existing boat being modified: 77.
- Battery-electric or hybrid propulsion (including an electric outboard): 41, 42 and all of 80–115.

### Items that do not apply to it

31 (unless at sea more than 24 hours with enclosed accommodation), 55 (pilot boats), 116–123 (ROUVs), 124–132 (police boats). The exemption in 16.4.2.3 (fire pump) is for boats of less than 8 m and does not apply to a 10 m RIB; the relaxation in 11.2.1.2 is for boats of less than 6 m in area category 6 and does not apply either. 14.8.2 lets a RIB stow its training manual away from the control position.

## Gaps to be aware of when encoding

- The Code sets no cable sizing, voltage-drop, overcurrent-protection or shore-power rules of its own for ordinary workboats; these come from the standards MIN 698 lists against 9.1.1 (`related.md`, section 19), which are not reproduced here and are not free to copy.
- No clause requires navigation-light failure indication, or states the power supply of fire detectors, bilge alarms or the general alarm (`related.md`, section 20).
- Table 17.2.1 (radio carriage), Table 18.4 (navigation lights by length – raw text only) and Figure A1.1 must be read from the PDF.
