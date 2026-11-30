# The Workboat Code Edition 3 – reference extracts

Reference material for encoding electrical rules for UK small workboats. The files in this folder are extracts from, and a digest of, a UK Government publication. They are not a substitute for the publication itself, and they are a snapshot: check the GOV.UK page for later amendments before relying on them.

Contains public sector information licensed under the Open Government Licence v3.0.

## The document

| | |
|---|---|
| Title (title page, p. 2) | **The Workboat Code Edition 3** – **The Safety of Small Workboats and Pilot Boats – A Code of Practice** |
| Edition | Edition 3 ("This is the third edition of the Code", clause 1.11). It replaces Workboat Code Edition 2 (as amended), the original 1998 code (the "Brown Code"), and MGN 280(M) so far as it applied to small workboats and pilot boats. |
| Issuing body | Maritime and Coastguard Agency (MCA), Ship Standards. GOV.UK classes the page as "Statutory guidance". |
| Legal basis | The Merchant Shipping (Small Workboats and Pilot Boats) Regulations 2023, SI 2023 No. 1216 (clause 1.10; GOV.UK page: "This Code should be read in conjunction with SI 2023 No. 1216"). |
| First published | 27 November 2023 (GOV.UK page). |
| In force | **13 December 2023** (clause 1.11: "13 December 2023, the date of entry into force of the Code"; same date on the GOV.UK page and in MIN 698). Annex 3 (Police Boats) applies "from the date of publication (1st June 2024)" (Annex 3, 1.3). |
| Version extracted | PDF imprint (p. 3): "Published: 22 January 2025", "© Crown Copyright 2024". GOV.UK page "Last updated: 22 January 2025". PDF metadata: created 22 January 2025, 349 pages. |
| Update history (GOV.UK page) | 27 November 2023 first published · 31 May 2024 Annex 3 (The Safety of Police Boats) added · 26 June 2024 Table A5.3 in Appendix 5 corrected and minor corrections to the Police Boat Annex foreword · 22 January 2025 "30.8.1 - Reinstated missing text on Control of Discharge of Oil" and changes to the Police Boat Annex (Table 18.1; new paragraph 3.5.2). |

The GOV.UK page states, under "Details" (quoted):

> This Code must, from the date of entry into force (13 December 2023), be used for new workboats and pilot boats.
>
> Existing vessels that are certificated under the Brown Code, its equivalent standard published in the technical Annex to MGN 280(M), or Workboat Code Edition 2, Amendment 1 shall meet the requirements of Workboat Code Edition 3 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later, except, where references to previous requirements are explicitly specified within individual sections of the Code they may comply with such requirements.
>
> New vessels which have their keels laid, or are at a similar stage of construction, between the entry into force of Workboat Code Edition 2 and the date of entry into force of the Code, may be considered as existing vessels that are certificated under Workboat Code Edition 2; or shall meet the requirements of Workboat Code Edition 3 in full.
>
> It should also be noted that, where any existing vessel upgrades, and phases-in, to the Workboat Code Edition 3 regime, it must do so fully. A vessel cannot meet a combination of the Workboat Code Edition 3 standards and those of earlier codes or standards.

## Sources and retrieval

All retrieved on **30 November 2026** with `curl`.

| Document | URL | Notes |
|---|---|---|
| Workboat Code Edition 3 – publication page | <https://www.gov.uk/government/publications/the-workboat-code-edition-3> | Lists one document: "The Workboat Code Edition 3, PDF, 8.91 MB, 349 pages". No separate annex files and no HTML version. |
| Workboat Code Edition 3 – PDF | <https://assets.publishing.service.gov.uk/media/6790d79bb1e4f5cbd3a34db5/Workboat_Code_Edition_3.pdf> | 9,341,406 bytes; SHA-256 `4d97a79860497888e4c8c5ab0189c4709fcf2ce47734d7f5fbd0b4edb70ff9eb`. Appendices 1–10 and Annexes 1–3 are inside this one file. |
| MIN 698 Amendment 2 (M) – publication page | <https://www.gov.uk/government/publications/min-698-amendment-2-m-workboat-code-edition-3-standards-and-guidelines-for-best-practice> | Published 10 June 2026. "This MIN expires 31 December 2026." |
| MIN 698 Amendment 2 (M) – PDF | <https://assets.publishing.service.gov.uk/media/6a291f49f553ec111222186d/MIN_698_Amendment_2.pdf> | 23 pages; 465,443 bytes; SHA-256 `44b01c582968f4c7d2489af43f27002d44c23a0a268602eb73db576620346a1e`. PDF imprint "Published: 03 June 2026". The Code's clause 9.1.1 and its "(See MIN 698)" references point here. |
| MGN 550 (M+F) Amendment 1 – publication page | <https://www.gov.uk/government/publications/mgn-550-mf-amendment-1-electrical-installations-guidance-for-safe-design-installation-and-operation-of-lithium-ion-batteries> | Published 3 January 2024; two HTML documents (main text; "Annex 1: References and Standards"). Cited by Annex 1 of the Code. |

## Files in this folder

| File | Content | Verbatim? |
|---|---|---|
| `README.md` | This file: identification, sources, table of contents, limitations. | – |
| `electrical.md` | Section 9 "Electrical Installations" complete (pp. 73–76). | Yes |
| `related.md` | Extracts from the rest of the Code bearing on electrical design, including Annex 1 (battery propulsion) complete, with clause and page numbers; MIN 698 entries for the electrical clauses; a table of standards and the clauses citing them; a list of topics looked for and not found. | Yes, inside block quotes and code blocks; editorial notes are labelled |
| `lithium.md` | MGN 550 (M+F) Amendment 1 complete, with its Annex 1. | Yes |
| `requirements.md` | Numbered digest of 135 discrete requirements with conditions, schematic-verifiability and a 10 m RIB flag; each traced to a clause quoted in the other files. | No – paraphrase |

## How the text was produced

- Text was extracted from the PDFs with `pdftotext -layout` (poppler), one file per page, and the clause text was then copied by script (not retyped) into markdown. Only whitespace and line wrapping were changed. MGN 550 was converted from its HTML.
- **Page numbers.** The number printed at the foot of each page of the Code equals the PDF page index, and that is the number used in every `[page N]` marker in these files. The contents list at the front of the PDF (pp. 4–11) is out of step with the body by one to three pages; both numbers are given in the table below.
- **Formatting added:** markdown headings, bold clause numbers, a list bullet in front of each `.1`, `.2` … sub-item marker, page markers, footnote labels.
- **Lost in extraction:** bold type for defined terms; superscript (footnote reference numbers appear fused to the preceding word, e.g. `spaces21`; "m3", "CO2", "H1/3" appear without super/subscript).
- Downloaded files were treated as data only.

## Table of contents of the Code

Titles and the first page number are as printed in the contents list of the PDF (pp. 4–11). The last column is the page on which the heading was actually found in the body (printed folio = PDF page index). Top-level entries are in bold. Where the body heading is worded differently from the contents entry (for example contents "19.4 Signaling Lamp", body "19.4 Signalling Lamp"; contents "Appendix Ap3.4", body "Appendix A3.4"), the contents wording is kept here.

| Contents entry | Page given in contents | Actual page |
|---|---|---|
| **1. Foreword** | 11 | 12 |
| Introduction | 11 | 12 |
| How to Use This Code | 13 | 14 |
| Authorisation of Survey and Certification to Certifying Authorities | 13 | 14 |
| Health and Safety Regulations | 14 | 15 |
| **2. Definitions** | 15 | 16 |
| **3. Application, Interpretation and Certification** | 30 | 31 |
| 3.1 Application | 30 | 31 |
| 3.2 Limitations | 30 | 31 |
| 3.3 Interpretations of the Code | 30 | 31 |
| 3.4 Equivalent Standards | 31 | 32 |
| 3.5 Maintaining and Operating the Vessels | 31 | 32 |
| 3.6 Accident Reporting | 32 | 33 |
| 3.7 Unique Identification Number | 32 | 33 |
| 3.8 Certification | 33 | 34 |
| 3.9 Dual Certificated Vessels, and Vessels Changing Operational Type or Area Category of Operation | 34 | 35 |
| 3.10 Area Categories of Operation | 35 | 36 |
| 3.11 Vessels Operating in Categorised Waters and/or a Restricted Service - Alternative Safety Standards | 36 | 37 |
| 3.12 Official Log Book | 37 | 38 |
| 3.13 Carriage of Equipment | 37 | 38 |
| 3.14 Risk Assessment of Operations | 37 | 38 |
| 3.15 Updating of the Code | 37 | 38 |
| **4. Certification and Examinations** | 39 | 40 |
| 4.1 General | 39 | 40 |
| 4.2 Compliance Examinations | 40 | 41 |
| 4.3 Issue of a Certificate under the Code | 40 | 41 |
| 4.4 Annual Examinations | 41 | 42 |
| 4.5 Intermediate Examinations | 42 | 43 |
| 4.6 Renewal Examinations | 43 | 44 |
| 4.7 Emergency Examinations | 43 | 44 |
| 4.8 Examination Regime | 44 | 45 |
| 4.9 Additional Requirements for Inflatable Boats and Rigid Inflatable Boats | 45 | 46 |
| 4.10 Additional Requirements for Dedicated Pilot Boats and Workboats with a Pilot Boat Endorsement | 45 | 46 |
| 4.11 Deficiencies of Machinery or Safety Equipment | 46 | 47 |
| 4.12 Appeal Against the Findings of an Examination | 46 | 47 |
| 4.13 Interim Certificates | 46 | 47 |
| 4.14 Vessels Other than UK Vessels Operating in UK Waters | 47 | 48 |
| 4.15 Letters/Statements of Compliance for Non-UK vessels | 47 | 48 |
| **5. Construction and Structural Strength** | 48 | 49 |
| 5.1 General Requirements | 48 | 49 |
| 5.2 Structural Strength | 49 | 50 |
| 5.3 Certificate of Construction | 50 | 51 |
| 5.4 Construction Materials | 51 | 52 |
| 5.5 Decks | 51 | 52 |
| 5.6 Watertight Bulkheads | 52 | 53 |
| 5.7 Offshore Energy Service Vessels | 53 | 54 |
| 5.8 Lifting and Towing | 53 | 54 |
| 5.9 Boats with a Buoyant Collar, Inflatable Boats and Rigid Inflatable Boats | 53 | 54 |
| **6. Weathertight Integrity** | 56 | 57 |
| 6.1 General | 56 | 57 |
| 6.2 Doorways, Hatchways and Companion Hatch Openings | 56 | 57 |
| 6.3 Skylights, Windows and Portlights | 58 | 59 |
| 6.4 Valves, pipes, ventilators, exhausts, sea inlets and discharges | 59 | 60 |
| **7. Water Freeing Arrangements** | 62 | 63 |
| 7.1 General Requirements | 62 | 63 |
| 7.2 Requirements for Rigid Inflatable Boats, Inflatable Boats or Boats with a Buoyant Collar | 63 | 64 |
| **8. Machinery, Propulsion and Fuel Systems** | 64 | 65 |
| 8.1 General Requirements | 64 | 65 |
| 8.2 Diesel Propulsion Systems | 64 | 65 |
| 8.3 Hybrid Propulsion Systems | 64 | 65 |
| 8.4 Electric Propulsion Systems | 65 | 66 |
| 8.5 Hybrid or Electric Outboards | 65 | 66 |
| 8.6 Petrol Propulsion Systems | 65 | 66 |
| 8.7 Alternative Propulsion Systems and Fuel Types | 66 | 67 |
| 8.8 Engine Starting and Stopping | 66 | 67 |
| 8.9 Automatic Shutting Down of Propulsion Systems (Kill Cords) | 66 | 67 |
| 8.10 Installation | 67 | 68 |
| 8.11 Fuel Pipes | 67 | 68 |
| 8.12 Fuel Tanks | 69 | 70 |
| 8.13 Stowage of Spare Petrol | 69 | 70 |
| 8.14 Pipes Carrying Flammable Liquids or Gases through Accommodation Spaces | 70 | 71 |
| 8.15 Noise and Vibrations | 71 | 72 |
| **9. Electrical Installations** | 72 | 73 |
| 9.1 General | 72 | 73 |
| 9.2 Lighting | 72 | 73 |
| 9.3 Batteries | 73 | 74 |
| 9.4 Electrical Cables | 73 | 74 |
| 9.5 Hazardous Spaces | 74 | 75 |
| 9.6 Lightning Protection | 74 | 75 |
| 9.7 Emergency Power Supplies | 74 | 75 |
| **10. Steering, Rudder and Propulsion Systems** | 76 | 77 |
| 10.1 General Requirements | 76 | 77 |
| 10.2 Steering System | 76 | 77 |
| 10.3 Rudder System | 77 | 78 |
| 10.4 Propulsion System | 77 | 78 |
| **11. Bilge Pumping** | 78 | 79 |
| 11.1 Bilge Pumping System Requirements | 78 | 79 |
| 11.2 Bilge Pumping Carriage Requirements | 78 | 79 |
| 11.3 Bilge Alarms | 79 | 80 |
| **12. Stability** | 80 | 81 |
| 12.1 General | 80 | 81 |
| 12A Vessels not required to be issued with an approved Stability Information Booklet | 82 | 83 |
| 12B Vessels required to be issued with an approved Stability Information Booklet | 88 | 89 |
| **13. Freeboard and Freeboard Marking** | 100 | 101 |
| 13.1 Minimum Freeboard for vessels which carry 1000 kg or less of cargo | 100 | 101 |
| 13.2 Minimum Freeboard for vessels which carry greater than 1000 kg of cargo | 100 | 101 |
| 13.3 Freeboard Mark and Loading | 101 | 102 |
| 13.4 Rigid Inflatable Boats, Inflatable Boats and Boats Fitted with a Buoyant Collar | 103 | 104 |
| **14. Life-Saving Appliances** | 104 | 105 |
| 14.1 General | 104 | 105 |
| 14.2 Liferafts | 104 | 105 |
| 14.3 Lifebuoys | 108 | 109 |
| 14.4 Lifejackets | 109 | 110 |
| 14.5 Thermal Protective Aids (TPAs) | 112 | 114 |
| 14.6 General Alarm | 112 | 114 |
| 14.7 Recovery of Persons from the Water | 113 | 115 |
| 14.8 Training Manual | 113 | 115 |
| 14.9 Maintenance of life-saving appliances | 113 | 115 |
| 14.10 Table of International Life-Saving Signals | 114 | 116 |
| 14.11 Drills, Training and Recording of Drills | 114 | 116 |
| 14.12 Search and Rescue Locating Devices | 114 | 117 |
| **15. Fire Safety** | 116 | 118 |
| 15.1 Machinery Space | 116 | 118 |
| 15.2 Open Flame Appliances and Gas Installations | 120 | 122 |
| 15.3 Liquid Fuel Appliances | 121 | 123 |
| 15.4 Portable Petrol Fuelled Equipment | 122 | 124 |
| 15.5 Assessment of the ignitability of upholstered furniture | 123 | 125 |
| 15.6 Detection | 123 | 125 |
| 15.7 Means of Escape | 124 | 126 |
| 15.8 Fire Control and Safety Plan | 125 | 127 |
| **16. Fire Appliances** | 126 | 128 |
| 16.1 Protection of machinery spaces and outboard engines | 126 | 128 |
| 16.2 Protection of Accommodation Spaces | 127 | 129 |
| 16.3 Portable Fire Extinguishers | 127 | 129 |
| 16.4 Fixed Fire Extinguishing Systems | 129 | 131 |
| 16.5 Fire Blanket | 131 | 133 |
| 16.6 Fire Buckets | 131 | 133 |
| **17. Radiocommunications Equipment** | 132 | 134 |
| 17.1 The Global Maritime Distress and Safety System (GMDSS) | 132 | 134 |
| 17.2 Carriage Requirements by GMDSS Sea Areas | 132 | 134 |
| 17.3 Radio Installation | 133 | 135 |
| 17.4 Portable VHF Radio | 133 | 135 |
| 17.5 Emergency Position Indicating Radio Beacon (EPIRB) | 135 | 137 |
| 17.6 Personal Emergency Radio Devices | 136 | 138 |
| 17.7 Test and Maintenance | 136 | 138 |
| 17.8 Radio Watches | 136 | 139 |
| 17.9 Ships’ Radio Licence | 137 | 139 |
| 17.10 Ships’ Radio Survey | 137 | 139 |
| **18. Navigation Lights, Shapes and Sound Signals** | 138 | 140 |
| **19. Navigation** | 141 | 143 |
| 19.1 General | 141 | 143 |
| 19.2 Compass | 141 | 143 |
| 19.3 Nautical Publications | 142 | 144 |
| 19.4 Signaling Lamp | 142 | 144 |
| 19.5 Echo Sounder | 142 | 144 |
| 19.6 Radar Reflector | 142 | 144 |
| 19.7 Additional Navigational Equipment requirements for vessels certified to operate in area category of operation 0, 1 or 2 | 143 | 145 |
| **20. Anchors and Cables** | 144 | 146 |
| 20.1 General | 144 | 146 |
| 20.2 Anchoring Systems | 145 | 148 |
| 20.3 Anchors | 146 | 148 |
| 20.4 Cables | 146 | 148 |
| **21. Accommodation and Recreational Facilities** | 148 | 150 |
| 21.1 All Vessels | 148 | 150 |
| 21A. Accommodation and Recreational Facilities for all vessels to which the MLC does not apply | 149 | 151 |
| 21A.1 General Requirements for all Vessels | 149 | 151 |
| 21A.2 All Vessels at Sea for More Than 24 Hours | 149 | 151 |
| 21B. Accommodation and Recreational Facilities for all vessels to which the MLC applies | 150 | 152 |
| 21B.1 Additional requirements for all vessels to which the MLC applies | 150 | 152 |
| 21B.2 Vessels less than 200 GT to which the MLC applies | 150 | 152 |
| 21B.3 Vessels of between 200 GT and less than 500 GT to which the MLC applies | 152 | 154 |
| **22. Protection of Personnel** | 153 | 155 |
| 22.1 Health and Safety at Work | 153 | 155 |
| 22.2 Structural Requirements and the Carriage of Equipment | 153 | 155 |
| 22.3 Safety and Transfer of Personnel | 155 | 157 |
| 22.4 Industrial Personnel Requirements | 156 | 158 |
| 22.5 The Code of Safe Working Practices for Merchant Seafarers | 156 | 158 |
| **23. Medical Care** | 158 | 160 |
| 23.1 Medical Stores | 158 | 160 |
| 23.2 Medical Care on Board a Vessel | 158 | 160 |
| 23.3 Vessel Owner’s Liability for Medical Care | 159 | 161 |
| **24. Tenders and Daughter Craft** | 160 | 162 |
| 24.1 Mother Vessels | 160 | 162 |
| 24.2 Tenders | 160 | 162 |
| 24.3 Tenders Launched and Recovered from Mother Vessels or Shore/Platform Based Facilities | 162 | 164 |
| **25. Cargo Carrying, Lifting, High Speed and Bow Push Up Operations** | 163 | 165 |
| 25.1 Cargo Carrying Operations | 163 | 165 |
| 25.2 Lifting Operations | 163 | 165 |
| 25.3 Vessels Fitted with Diver Lifts | 166 | 168 |
| 25.4 High Speed or Planing Mode Operations | 167 | 169 |
| 25.5 Bow Push Up Operations | 167 | 170 |
| **26. Towing and Non-Self-Propelled Vessels** | 169 | 171 |
| 26.1 General | 169 | 171 |
| 26.2 Towing Arrangements | 170 | 172 |
| 26.3 Risk Assessment of Towing Operations | 170 | 172 |
| 26.4 The Towed Vessel or Floating Object | 172 | 174 |
| 26.5 Non-Self-Propelled Vessels | 172 | 175 |
| **27. Dedicated Pilot Boats and Workboats with a Pilot Boat Endorsement** | 174 | 176 |
| 27.1 General | 174 | 176 |
| 27.2 Requirements for all Pilot Boats | 174 | 176 |
| **28. Manning** | 177 | 179 |
| 28.1 Minimum Manning and Qualifications Requirements | 177 | 179 |
| 28.2 Single Handed Operations | 177 | 179 |
| 28.3 Keeping a Safe Navigational Watch | 179 | 181 |
| **29. Carriage and Transfer of Dangerous Goods** | 180 | 182 |
| 29.1 General | 180 | 182 |
| 29.2 Document of Compliance for the Carriage of Dangerous Goods | 181 | 183 |
| 29.3 Documentation | 181 | 183 |
| 29.4 Stowage and Segregation Requirements | 182 | 184 |
| 29.5 Scuppers and Drains | 184 | 186 |
| 29.6 Electrical Equipment | 184 | 186 |
| 29.7 Structural Fire Protection | 184 | 186 |
| 29.8 Fire Fighting Equipment | 185 | 187 |
| 29.9 First Aid Kit Requirements | 185 | 187 |
| 29.10 Transfer Arrangements of Marine Gas Oil (MGO) | 185 | 187 |
| 29.11 Carriage of Dangerous Goods by Industrial Personnel or Passengers | 188 | 190 |
| **30. Prevention of Pollution** | 189 | 191 |
| 30.1 Port Waste Reception Facilities | 189 | 191 |
| 30.2 Sewage | 189 | 191 |
| 30.3 Garbage | 189 | 191 |
| 30.4 Anti Foul Systems | 191 | 193 |
| 30.5 Air Pollution | 191 | 193 |
| 30.6 Oil Pollution Prevention | 192 | 194 |
| 30.7 Oil Filtering Equipment | 192 | 194 |
| 30.8 Control of Discharge of Oil | 193 | 195 |
| **31. Safety Management** | 194 | 197 |
| 31.1 General | 194 | 197 |
| 31.2 Safety Management System | 194 | 197 |
| 31.3 Cyber Security | 194 | 197 |
| **32. Appendix 1** | 196 | 199 |
| Alternative Compliance Standards for Manned Rigid Inflatable Boats and Open Boats Wishing to Operate Outside the Hours of Daylight Within Area Category 3 or 5 | 196 | 199 |
| **33. Appendix 2** | 198 | 201 |
| 2A Liquid Petroleum Gas Installation for Domestic Marine Use | 198 | 201 |
| 2B On Board Instructions and Information for Fired Heating Appliances | 202 | 205 |
| **34. Appendix 3** | 203 | 206 |
| Stability Information Booklet Contents | 203 | 206 |
| **35. Appendix 4** | 212 | 215 |
| Use of ISO “First of Type” Righting Moment Curve for Stability Assessment | 212 | 215 |
| **36. Appendix 5** | 214 | 217 |
| Safe Manning | 214 | 217 |
| **37. Appendix 6** | 221 | 224 |
| United Nations Hazard Classes and IMDG Code Labels and Placards | 221 | 224 |
| **38. Appendix 7** | 227 | 230 |
| Oil Pollution Prevention | 227 | 230 |
| **39. Appendix 8** | 230 | 233 |
| Safety Management System | 230 | 233 |
| **40. Appendix 9** | 235 | 238 |
| Transitional Arrangements | 235 | 238 |
| **41. Appendix 10** | 236 | 239 |
| Sample Certificates | 236 | 239 |
| **42. Annex 1** | 249 | 252 |
| Alternative Fuels and Propulsion Systems | 249 | 252 |
| **43. Annex 2** | 265 | 268 |
| Remotely Operated Unmanned Vessels | 265 | 268 |
| **44. Annex 3** | 293 | 296 |
| The Safety of Police Boats | 293 | 296 |
| **45. Appendix Ap3.1** | 336 | 339 |
| Application for a Police Boat Certificate | 336 | 339 |
| **46. Appendix Ap3.2** | 339 | 342 |
| Boatbuilders Declaration for a United Kingdom Police Boat | 339 | 342 |
| **47. Appendix Ap3.3** | 340 | 343 |
| Owner’s Declaration for a United Kingdom Police Boat | 340 | 343 |
| **48. Appendix Ap3.4** | 341 | 344 |
| Records of Particulars of a Police Boat Certified in Accordance with the Safety of Police Boats – Workboat Code Edition 3 Annex 3 | 341 | 344 |
| **49. Appendix Ap3.5** | 342 | 345 |
| Declaration of a Survey/Examination of a Police Boat | 342 | 345 |
| **50. Appendix Ap3.6** | 344 | 347 |
| Police Boat Certificate | 344 | 347 |

Section 9, the electrical section, is therefore on pages 73–76, not 72–75.

## What could not be retrieved or did not survive extraction

Everything requested was retrievable from the two permitted hosts. Nothing was filled in from memory. The following did not come through text extraction and is **not** reproduced; each is flagged at the relevant point in `related.md`:

| Item | Page | Status |
|---|---|---|
| Table 17.2.1 – Carriage Requirements by GMDSS Area | 136 | Not reproduced (merged cells and "or" links; values cannot be attributed to columns). The notes under it (p. 137) are reproduced. |
| Table 18.4 – Common navigation lights, shapes and sound signalling appliance requirements | 141–142 | Raw extractor output only, with a warning; cell boundaries and superscript note references are unreliable. |
| Figure A1.1 – Acceptance Matrix for Restricted Area Category 3 RIBs and Open Boats without a Permanent Substantial Enclosure | 200 | Not reproduced. |
| Formula in Annex 1, 1.3.3 (air changes per hour) | 253 | Reproduced as extracted; original layout of the fraction not preserved. |
| Table 3.10.2 and the Design Category table | 37, 20 | Survived; shown as extracted. |

Not extracted because they have no bearing on electrical design (the text is in the PDF): sections 5–7, 10, 12, 13, 16 (other than the clauses quoted), 20–26, 28, 30, 31, Appendices 2B, 3, 4, 6, 7, 8, 10, and most of Annexes 2 and 3. Standards named by MIN 698 (BS, EN, ISO, IEC) are copyright of their publishers and were neither available on the permitted hosts nor fetched; only their titles, as listed by MIN 698, appear here.

## Slips noticed in the source (reproduced as printed, not corrected)

- 9.1.3.3 cites "IEC 61440"; MIN 698 lists "BS EN 61140: 2016 Protection against electric shock" against 9.1.1.
- 9.7.2.1 reads "in the vent of failure".
- The definition of "Area category of operation" (p. 16) refers to "section 3.2"; the categories are in 3.10.
- 14.12.1 lists "a waterproof and electric signalling lamp" twice.
- Annex 1 has no clause 3.4.3 (3.4.2 is followed by 3.4.4).
- The contents list page numbers are one to three pages low.

## Licence

Contains public sector information licensed under the Open Government Licence v3.0.

Source material © Crown copyright (Maritime and Coastguard Agency). Licence text: <https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/>.
