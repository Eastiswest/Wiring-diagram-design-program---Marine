# Workboat Code Edition 3 – other provisions bearing on electrical design (verbatim extracts)

Sources (all retrieved 30 November 2026):

- *The Workboat Code Edition 3*, MCA, PDF marked "Published: 22 January 2025", 349 pages – <https://assets.publishing.service.gov.uk/media/6790d79bb1e4f5cbd3a34db5/Workboat_Code_Edition_3.pdf>
- *MIN 698 Amendment 2 (M) Workboat Code Edition 3 – Standards and Guidelines for Best Practice*, MCA, published 10 June 2026, 23 pages – <https://assets.publishing.service.gov.uk/media/6a291f49f553ec111222186d/MIN_698_Amendment_2.pdf>

Contains public sector information licensed under the Open Government Licence v3.0.

## How to read this file

- Text in block quotes (`>`) is copied mechanically from the `pdftotext -layout` output of the source. Words are not changed. Formatting added: bold clause numbers, markdown headings for the Code's own headings, a list bullet before each `.1`, `.2` … sub-item marker, re-joined line wraps.
- `[page N]` / `[p. N]` give the page number printed at the foot of the page (equal to the PDF page index). The contents list in the PDF is out by 1–3 pages; see `README.md`.
- Tables that survived extraction are shown in fenced `text` blocks exactly as extracted (not rebuilt). Tables and figures that did not survive are named, with their page, and not reproduced.
- Footnote reference numbers appear fused to the preceding word (for example `spaces21`), because superscript is lost. The footnote text is given after the extract as "Footnote N (p. N)".
- Bold type for defined terms is lost.
- Lines beginning "**Note (editor, not Code text):**" and the `##`/`###` headings that carry no clause number are editorial and are not part of the Code.
- The complete Section 9 (Electrical Installations) is in `electrical.md` and is not repeated here; it is referred to by clause number.
- MGN 550 (lithium-ion batteries), which Annex 1 of the Code refers to, is in `lithium.md`.

## Contents of this file

1. Application, new and existing vessels, transitional arrangements
2. Area categories of operation
3. Vessel-type definitions; open boats, RIBs, inflatable boats and boats with a buoyant collar
4. Machinery: independence of systems, starting arrangements and starting batteries, kill cords
5. Bilge pumps and bilge alarms
6. Navigation lights
7. Signalling lamp, searchlight, compass light
8. Emergency lighting, emergency and back-up power, general alarm
9. Fire detection and fire-related electrical provisions
10. Radio and navigation equipment and their power supply
11. Battery systems, including Annex 1 (battery propulsion: lithium-ion and lead-acid) in full
12. Earthing, bonding, lightning protection, cathodic protection
13. Shore supply and shore charging
14. Hazardous spaces and electrical equipment in explosive atmospheres
15. Documentation and plans to be submitted or carried
16. Examination (survey) of the vessel
17. Annex 2 (Remotely Operated Unmanned Vessels) – electrical extracts
18. Annex 3 (Police Boats) – electrical extracts
19. Standards cited for electrical work, with the citing clause
20. Things looked for and not found

## 1. Application, new and existing vessels, transitional arrangements

> *[page 12]*
>
> **1.7** This Code applies to vessels operated by crew, and to vessels with no persons on board operated from a Remote Operation Centre. Such vessels are treated, by both UK and international law, as a type of cargo vessel and the level of safety and protection for those on board, and/or operating the vessel remotely, is considered commensurate with the current expectations of the general public for such vessels.
>
> **1.8** A vessel intending to operate as a Remotely Operated Unmanned Vessel shall meet the requirements set out in Annex 2 in addition to the relevant sections of the Code.

> *[page 13]*
>
> **1.11** This is the third edition of the Code. It replaces The Workboat Code Edition 2, as amended which was introduced in December 2018 and also the original Workboat Code titled, “The Safety of Small Workboats and Pilot Boats – A Code of Practice” that was introduced in 1998. This Code applies to workboats, pilot boats and Remotely Operated Unmanned Vessels, the keels of which are laid, or are at a similar stage of construction, on or after 13 December 2023, the date of entry into force of the Code. From that date, this Code supersedes the original Code, Workboat Code Edition 2, as amended, and also the use of MGN 280(M) “Small Vessels in Commercial Use for Sport or Pleasure, Workboats and Pilot Boats – Alternative Construction Standards” as applicable to small workboats and pilot boats.

> *[page 31]*
>
> **3.1.1** This Code applies to workboats that operate to sea, and to all dedicated pilot boats operating either at sea or in categorised waters. It applies to vessels carrying cargo and/or not more than an aggregate 12 passengers and industrial personnel. It applies to United Kingdom (UK) vessels wherever they may be, and to non-United Kingdom vessels in UK waters or operating from UK ports whilst in UK waters.
>
> **3.1.2** The Code does not apply to any vessels that operate underwater, hovercraft or those in use for sport or pleasure.
>
> **3.1.3** New vessels shall comply with the applicable requirements set out in this Code.
>
> Existing vessels with a valid Workboat Certificate, issued under the previous versions of the Code named in section 1.11, shall comply with the applicable requirements set out in this Code on the date or at the time of the examination specified in Appendix 9.
>
> **3.1.4** A vessel that has been previously certificated under a version of the Codes of Practice named in section 1.11 but which certification has lapsed, been suspended or otherwise invalidated for fewer than 5 years, may be certified provided it complies with the requirements of the version of the Code under which it was most recently certified, as set out in this Code. Documentary evidence of the previous certification shall be presented and any modifications during the uncertified period shall be declared.

> *[page 32]*
>
> **3.5.3** A vessel, its machinery, equipment and fittings shall be designed to be efficient for its intended purpose, use and be suitable for the intended area category of operation of the vessel. This shall include an ongoing maintenance and inspection regime that ensures the continued effective operation.
>
> **3.5.4** In determining whether an item is efficient, the Certifying Authority may rely on compliance with standards as recognised by the Administration. Where a Certifying Authority does not rely on an international standard, it shall clearly document the approval process used and the rationale and justification for not using the standard.
>
> **3.5.5** Where an existing vessel has new equipment installed, or undergoes modification, the requirements of this Code relevant to the change, shall be applied as far as is practicable.

> *[page 20]*
>
> “Existing vessel” means a vessel which is not a new vessel;

> *[page 25]*
>
> "New vessel" means a vessel, the keel of which was laid, or the construction or lay-up was started, on or after the first day on which this Code came into force, or any vessel where there has not been a valid certificate for the previous five years;

> *[page 25]*
>
> “Modification” means any change to the vessel or its equipment that would affect the vessel’s compliance with statutory requirements, or that would require an amendment to its statutory certification, including the SWB2;

### Appendix 9 – Transitional Arrangements (complete, p. 238)

**Note (editor, not Code text):** Shown as extracted, in its original line layout.

```text
APPENDIX 9
TRANSITIONAL ARRANGEMENTS
1   This Appendix outlines the transitional arrangements required for vessels to comply with
    the Code.

2   To the extent necessary, the requirements set out in Workboat Code Edition 1 (the “Brown
    Code”), its equivalent standard published in the technical Annex to MGN 280(M), and the
    Workboat Code Edition 2, Amendment 1 are incorporated into the Code.

3   Existing vessels that are certificated under the Brown Code, its equivalent standard
    published in the technical Annex to MGN 280(M), or Workboat Code Edition 2,
    Amendment 1 shall meet the requirements of the Code by the vessel’s next renewal
    examination or three years after the date of entry into force of the Code, whichever is later,
    except, where references to previous requirements are explicitly specified within
    individual sections of the Code they may comply with such requirements.

4   Vessels which have their keels laid, or are at a similar stage of construction, between
    the entry into force of Workboat Code Edition 2 and the entry into force of the Code, may:

    .1   for the purposes of paragraph 3, be considered as existing vessels that are
         certificated under Workboat Code Edition 2; or

    .2   meet the requirements of the Code in full.

5   The Brown Code, its equivalent standard published in the technical Annex to MGN
    280(M), and the Workboat Code Edition 2, Amendment 1 shall no longer be recognised
    for new vessel certifications after the date of entry into force of the Code.

6   Where sections of the Code refer to further details in appendices, it shall be taken that
    compliance with the requirements set out in these appendices is also required.
```

**Note (editor, not Code text):** Many individual clauses carry their own transitional sentence ("Existing vessels transitioning from … shall meet the requirements of … at the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later"). Those sentences are quoted with the clause they belong to. The date of entry into force is 13 December 2023 (clause 1.11 above).

## 2. Area categories of operation

> *[page 16]*
>
> “Area category of operation” means the limit of operation of a vessel based on its certificate. The categories and their limitations are as per section 3.2 of the Code;

**Note (editor, not Code text):** The definition above points to "section 3.2"; in this edition the categories are set out in 3.10 (below). Section 3.2 is "Limitations".

> *[page 36]*
>
> ### 3.10 Area Categories of Operation
>
> **3.10.1** A vessel may be issued a Certificate which permits it to operate in one of the following areas:
>
> Area Category 6 - within 3 miles of land and not more than 3 miles radius from either the point of departure to sea or the seaward boundary of categorised waters, in favourable weather and daylight;
>
> *[page 37]*
>
> Area Category 5 - within 3 miles of land and not more than 3 miles radius from either the point of departure to sea or the seaward boundary of categorised waters in favourable weather;
>
> Area Category 4 - Up to 20 miles from a safe haven, in favourable weather and in daylight;
>
> Area Category 3 - Up to 20 miles from a safe haven;
>
> Area Category 2 - Up to 60 miles from a safe haven;
>
> Area Category 1 - Up to 150 miles from a safe haven;
>
> Area Category 0 – Unrestricted service.
>
> **3.10.2** Vessels which have valid certification for a specific design category under the Recreational Craft Regulations (RCR) shall be considered suitable for operation in the corresponding area category of operation, as outlined in table 3.10.2.

**Note (editor, not Code text):** Table 3.10.2 (p. 37) survived extraction and is shown as extracted. In the last three rows the wave-height cell wraps ("Up to, and including," / "2").

```text
Table 3.10.2 ─ Area Categories of Operation, RCR categories and operating
conditions

     Area          RCR Design             Wind force             Significant wave
  Category of     Cat (minimum)                                       height
   Operation                           (Beaufort scale)            (H1/3 metres)
       0                 A               Exceeding 8                Exceeding 4
       1                 A                Exceeding 8              Exceeding 4
       2                 B           Up to, and including, 8   Up to, and including 4
       3                 B           Up to, and including, 8   Up to, and including 4
       4                 C           Up to, and including, 6   Up to, and including,
                                                                         2
       5                 C           Up to, and including, 6   Up to, and including,
                                                                         2
       6                 C           Up to, and including, 6   Up to, and including,
                                                                         2
```

> *[page 37]*
>
> **3.10.3** Vessels operating in Area Category of Operation 3, 4, 5 or 6 may, depending on the nature of the vessel and its use, be restricted to less than the above specified limits. Such a restriction shall be recorded on the vessel’s Certificate.
>
> **3.10.4** A vessel engaged in pilotage services shall have either a valid Pilot Boat Certificate or a valid Workboat Certificate with Pilot Boat Endorsement allowing it to operate in the area(s) in which it provides a pilotage service, including areas which are not to sea.

### Definitions used by the area categories

> *[page 19]*
>
> “Daylight” means one hour before sunrise until one hour after sunset. In tropical waters this is to be from sunrise to sunset;

> *[page 20]*
>
> “Favourable weather” with respect to a small vessel means conditions existing throughout a voyage or excursion in which the effects either individually or in combination of swell, height of waves, strength of wind and visibility cause no hazard to the safety of the vessel, including handling ability;
>
> In making a judgement on favourable weather, the Master should have due regard to official weather forecasts for the area category of operation of the vessel or to weather information for the area which may be available from the Coastguard or similar coastal safety organisation;

> *[page 25]*
>
> “Mile” means a nautical mile of 1852 metres;

> *[page 27]*
>
> “Safe haven” means a harbour or shelter of any kind which affords safe entry and protection from the force of weather;

> *[page 28]*
>
> "To sea" and “at sea” means beyond the extent of categorised waters, as defined in MSN 1837 (M) Amendment 2 – “Categorisation of Waters”, as amended;

> *[page 29]*
>
> “Up to” means up to but not including the maximum value, e.g. up to 20 miles means to just less than 20 miles;

> *[page 17]*
>
> “Categorised Waters” means waters designated as categorised in the Merchant Shipping (Categorisation of Waters) Regulations 1992, (SI 1992 No. 2356), as amended, and MSN 1837(M) Amendment 2 – Categorisation of Waters, as amended;

### Design Category (definition, p. 20)

> *[page 20]*
>
> “Design Category” means a description of the wind and sea conditions for which a vessel is considered suitable under the Recreational Craft Regulations 2017 (SI 2017/737), as amended. See table below;

**Note (editor, not Code text):** The table inside this definition (p. 20) survived extraction and is shown as extracted.

```text
Design              Wind force                    Significant wave height
category            (Beaufort scale)              (H 1/3, metres)
A                   Exceeding 8                   Exceeding 4
B                   Up to, and including, 8       Up to, and including 4
C                   Up to, and including, 6       Up to, and including, 2
D                   Up to, and including, 4       Up to, and including, 0.5
```

## 3. Vessel-type definitions; open boats, RIBs, inflatable boats and boats with a buoyant collar

### Definitions

> *[page 25]*
>
> “Open boat” means a vessel which within its length is:
>
> - .1 not fitted with a watertight weather deck;
> - .2 is fitted with a watertight weather deck over part of its length; or
> - .3 is fitted with a watertight weather deck over the whole of its length but the freeboard does not meet the minimum requirement (section 12);

> *[page 27]*
>
> “Rigid inflatable boat” means a vessel with inflatable tubes, attached to a solid hull. The tubes are inflated during normal craft operation;

> *[page 22]*
>
> “Inflatable Boat” means a vessel which attains its form through inflatable tubes only, which are not attached to a solid hull;

> *[page 17]*
>
> “Boat fitted with a buoyant collar” means a vessel of similar form to a rigid inflatable boat, where the inflatable tubes are replaced by solid, or hollow, buoyant sections;

> *[page 19]*
>
> “Decked vessel” means a vessel with a continuous watertight weather deck which extends from stem to stern and has positive freeboard throughout, in any condition of loading of the vessel. Where an appropriate ISO standard is used, the definition should be taken from those standards as applicable;

> *[page 22]*
>
> “Length” means the overall distance from the foreside of the foremost fixed permanent structure to the aft side of the aftermost fixed permanent structure of the vessel. With regard to inflatable boats, rigid inflatable boats, or boats fitted with a buoyant collar, length should be taken from the foremost part of tube or collar, to the aft most part of the tube or collar;

> *[page 28]*
>
> “Substantial enclosure” means an area of the vessel which is enclosed on all sides by solid divisions in line with a definition of an accommodation space and provides protection of persons on board;

> *[page 19]*
>
> “Control position” means a conning position which is manned whilst the vessel is underway;

> *[page 28]*
>
> “Small vessel” means a vessel of less than 24 metres in load line length, or in the case of a vessel the keel of which was laid or which was at a similar stage of construction before 21st July 1968, less than 150 tons and in this definition – “tons” means gross tons, measured in accordance with the regulations for measuring tonnage in force on 20th July 1968;

### Where a RIB / boat with a buoyant collar may be certified (5.9.2 and 5.9.3.1, p. 55)

> *[page 55]*
>
> #### 5.9.2 Boats with a Buoyant Collar and Rigid Inflatable Boats in Area Category of Operation 2 or 3
>
> **5.9.2.1** A boat with a buoyant collar or a rigid inflatable boat which is operated as an independent vessel in area category of operation 2 or 3 (and is not a tender operating from a vessel) shall be of a design and construction which would meet the requirements of Chapter III of the 1974 SOLAS Convention, as amended, and the parts of the Annex to IMO Resolution MSC.48(66) – “International Life-Saving Appliance Code”, as amended, and MSC.81(70) – “Testing and Evaluation of Life–Saving Appliances”, as amended – which are appropriate to the type of boat and subject to the variations which are given in the Code.
>
> Alternatively, a boat with a buoyant collar or a rigid inflatable boat which intends to operate as an independent vessel in area category of operation 2 or 3 (and is not a tender operating from a vessel) shall be of a design and construction which would meet the requirements of ISO 12215 and ISO 6185.
>
> **5.9.2.2** A boat with a buoyant collar or a rigid inflatable boat which is operated as an independent vessel in area category of operation 3 may be accepted if built to RCR Design Category A or B.
>
> **5.9.2.3** Inflatable boats are not appropriate for operation as an independent vessel in area category of operation 2 and 3 and shall not be issued with a certificate for these areas.
>
> **5.9.2.4** A boat with a buoyant collar or a rigid inflatable boat may only be certified for operations in area category of operation 2, if it has a permanent and enclosed accommodation space for all persons on board and the vessel has a steering position for the vessel within the enclosed space.
>
> **5.9.2.5** A boat with a buoyant collar or a rigid inflatable boat may only be certified for area category of operation 3, if fitted with a substantial enclosure for the protection of persons on board, subject to approval by the Certifying Authority.
>
> **5.9.2.6** A boat with a buoyant collar or rigid inflatable boat which is not fitted with a substantial enclosure, may only be certified for area category of operation 3, where the vessel complies with the requirements set out in Appendix 1.
>
> #### 5.9.3 Boats with a Buoyant Collar, Inflatable Boats and Rigid Inflatable Boats in Area Categories 4, 5 and 6
>
> **5.9.3.1** A boat with a buoyant collar, an inflatable boat or a rigid inflatable boat which is intended to operate as an independent vessel in area category of operation 4, 5 or 6 shall be designed and built to a standard, as detailed in the MIN 698, approved by the Administration for their intended use.

### Kill cords (8.9, pp. 67–68)

> *[page 67]*
>
> ### 8.9 Automatic Shutting Down of Propulsion Systems (Kill Cords)
>
> The following section covers the means of preventing injury in the event of a person(s) unintentionally entering the water whilst the propeller is running, such systems are often referred to as kill cords but other technologies exist which achieve the same objective.
>
> **8.9.1** Any inflatable boat, rigid inflatable boat, boat fitted with a buoyant collar, open boat, or other vessel where there is a risk of the helmsperson falling overboard shall be fitted with a kill cord which shall be securely attached to the helmsperson and used at all times whilst the engine is running and in gear.
>
> *[page 68]*
>
> **8.9.2** Any inflatable boat, rigid inflatable boat, boat fitted with a buoyant collar, open boat, or other vessel where there is a risk of the helmsperson falling overboard shall have either:
>
> - .1 a spare kill cord on board; or
> - .2 a kill system which is capable of override; or
> - .3 a sprung loaded throttle to return to idle in lieu of meeting the requirements of 8.9.1.
>
> **8.9.3** A Certifying Authority may accept alternative provisions that are at least as effective as those set out in 8.9.1 and 8.9.2 where the owner/operator of any inflatable boat, rigid inflatable boat, boat fitted with a buoyant collar, open boat, or other vessel where there a risk of the helmsperson falling overboard from that vessel, demonstrates to the Certifying Authority the ability to automatically stop and manually restart the engines in the case of the helmsperson falling overboard.

### Bilge pumping relaxations and additions (11.2, p. 80)

> *[page 80]*
>
> **11.2.1.2** Open boats, rigid inflatable boats, inflatable boats and boats fitted with a buoyant collar of less than 6 metres in length operating in area category of operation 6 are not required to comply with 11.2.1.1 and may instead carry a minimum of one hand powered bilge pump, one hand bailer, or one bucket of minimum capacity 10 litres.

> *[page 80]*
>
> **11.2.3.2** Open boats, rigid inflatable boats, inflatable boats and boats fitted with a buoyant collar of 6 metres in length and over, shall carry a hand bailer, or a bucket of minimum capacity of 10 litres, in addition to the bilge pumping requirements in section 11.2.1.1.

### Stowage of manuals (14.8.2, p. 115; 14.9, p. 116)

> *[page 115]*
>
> **14.8.2** For open boats, inflatable boats, rigid inflatable boats and boats with a buoyant collar a vessel’s training manual may be stowed in an alternative location on board the vessel to prevent damage due to exposure.

### Fire pump exemption (16.4.2.3, p. 132)

> *[page 132]*
>
> **16.4.2.3** Open boats, inflatable boats, rigid inflatable boats and boats with a buoyant collar of less than 8 m length not fitted with a substantial enclosure are exempt from the requirement of 16.4.2.1

### Navigation light heights

**Note (editor, not Code text):** Note d to Table 18.4 (p. 142) says how vertical height is measured on open boats, RIBs, inflatable boats and boats with a buoyant collar. It is reproduced with the table in section 6 below.

### Appendix 1 – operation outside daylight in Area Category 3 or 5 (p. 199)

**Note (editor, not Code text):** Appendix 1 text (p. 199) is shown as extracted, in its original line layout.

```text
APPENDIX 1
ALTERNATIVE COMPLIANCE STANDARDS FOR MANNED RIGID
INFLATABLE BOATS AND OPEN BOATS WISHING TO OPERATE
OUTSIDE THE HOURS OF DAYLIGHT WITHIN AREA CATEGORY 3
OR 5
For the purposes of this Appendix the following definitions are provided:

‘full risk assessment’ means a written risk assessment that fully considers all risks that the
vessel and persons on board could reasonably expect to encounter during operation outside
of the hours of daylight. Where risks are identified in the risk assessment, mitigation to reduce
any identified risk must be taken where possible.

‘wearing of a lifejacket’ means that all persons on board wear an approved lifejacket in
accordance with the requirements of the Code. Where additional personal exposure
protection clothing is worn, the lifejacket shall be suitable to be worn with that clothing. The
lifejacket shall be fitted with a light.

‘carrying of personal exposure protection clothing’ means each person on board has the
following:

1              A dry suit, a floatation suit meeting EN ISO 15027-1, or other suitable foul
               weather clothing;
2              Warm head wear; and
3              Where the dry suit, flotation suit meeting EN ISO 15027-1, or other foul weather
               clothing is not insulated, warm clothing worn beneath the dry suit, floatation suit
               meeting EN ISO 15027-1, or other suitable foul weather.
               An immersion suit is not suitable foul weather clothing.

1.             Certification

1.1            “Area Category 3 Restricted” is an endorsement to a vessel already certificated
               to an existing area category of operation and not an area category of
               operation in its own right.

1.2            The vessel shall meet all the requirements of, and be certificated to, an area
               category of operation. This Certificate shall then be endorsed with “Area
               Category 3 Restricted”. The additional operational limitations and requirements
               as per Figure A1.1, shall be included within the ‘conditions’ section of the
               Certificate.

2.             Manning

2.1            The minimum Master qualification for operation outside the hours of daylight
               or where the vessel is used in a high speed or planing mode operation, is a
               commercially endorsed RYA/DfT Advanced Powerboat Certificate with suitable
               experience of relevant operation. Minimum manning requirements shall be
               endorsed within the ‘conditions’ section of the Certificate for clarity to the
               vessel owner/operator.
```

**Note (editor, not Code text):** Figure A1.1 "Acceptance Matrix for Restricted Area Category 3 Rigid Inflatable Boats and Open Boats without a Permanent Substantial Enclosure" (p. 200, with footnote 121 on seasonal restrictions) did not survive text extraction: the matrix cells are interleaved and cannot be attributed to rows and columns. It is not reproduced. Consult page 200 of the PDF. Among its cells is a requirement for "a secondary means of propulsion with totally independent systems" for some of the permitted combinations; which combinations must be read from the PDF.

> *[page 29]*
>
> “Totally independent system” means a system which has 100% redundancy, and of which any part does not rely on another system;

**Note (editor, not Code text):** Other provisions that name these vessel types but have no electrical content were not extracted: 4.9 (airtightness test, p. 46), 5.1.5 and 5.9 generally (construction, pp. 49, 54–56), 7.2 (water freeing, p. 64), 12A.3 (stability, p. 85), 13.4 (freeboard, p. 104), 22.2.2.8 and 22.2.4 (personnel protection, pp. 156–157), 24.2.2.2 (Type 2 tenders, p. 163), 25.4.5 (seating at high speed, p. 169). Police-boat RIB provisions are in section 18 below.

## 4. Machinery: independence of systems, starting arrangements and starting batteries

> *[page 65]*
>
> **8.1.1** A vessel shall be provided with a propulsion system suitable for marine use and with sufficient fuel capacity or charge for its intended area category of operation.
>
> **8.1.2** The engine type, systems and installations essential to the propulsion and the safety of the vessel shall be of design, type, power and construction adequate to operate in accordance with the intended purpose of the vessel, its area category of operation and shall be designed to operate when the vessel is inclined up to 15 degrees of heel and 7.5 degrees of trim.
>
> **8.1.3** Where a vessel is fitted with multiple engine spaces these shall be totally independent systems and shall include separate fuel, control and electrical systems.
>
> An existing vessel transitioning from MGN 280 or the Brown Code which cannot practicably meet the requirements of 8.1.3 may be permitted to have alternate arrangements, subject to the satisfaction of the Certifying Authority.

### Hybrid and electric propulsion (8.3–8.5, pp. 65–66)

> *[page 65]*
>
> ### 8.3 Hybrid Propulsion Systems
>
> **8.3.1** Where a vessel is fitted with a battery-hybrid propulsion system it shall be designed to use one power source as primary power with the other source used as a secondary power source, boost or in an emergency. Requirements for electric propulsion systems are detailed in Annex 1.
>
> **8.3.2** A hybrid propulsion system shall, where practicable, be designed so it is not vulnerable to a single point of failure. The system shall be capable of providing power following failure of either the engine or electric motor.
>
> **8.3.3** Batteries used as a source of power for propulsion may share a boundary with fuel tank(s) or accommodation spaces, where the boundary is of steel or other equivalent material.
>
> *[page 66]*
>
> ### 8.4 Electric Propulsion Systems
>
> **8.4.1** Requirements for pure electric propulsion systems (i.e. exclusively using batteries as a power source for propulsion) are detailed in Annex 1.
>
> **8.4.2** A vessel shall not be fitted with a pure electric propulsion system powered by battery types other than those covered in Annex 1 unless permitted on a case-by-case basis, by the Administration. The vessel owner/operator shall demonstrate that an appropriate level of safety is provided to the satisfaction of the Administration which shall include verification that the machinery and systems have been installed in accordance with UK authorised Recognised Organisation standards.
>
> ### 8.5 Hybrid or Electric Outboards
>
> **8.5.1** A vessel may be fitted with a battery-hybrid or pure electric outboard. Requirements for electric propulsion systems are detailed in Annex 1.
>
> **8.5.2** The battery used as a source of power for propulsion for a hybrid or electric outboard shall be of a type suitable for marine use.

### Engine starting (8.8, p. 67)

> *[page 67]*
>
> **8.8.1** A vessel’s engine shall be started either:
>
> - .1 by mechanical, air, hand or electric (with independent batteries) means; or
> - .2 by means other than that listed in 8.8.1.1 but which is equally effective and to the satisfaction of the Certifying Authority.
>
> **8.8.2** Where the sole means of starting an engine is by battery; a back-up battery and charging facility shall be available. Both batteries shall be connected to the starter motor via a ‘change over switch’. The batteries shall not discharge in parallel and shall be linked by an emergency link isolator or other means of cross-connecting to allow the starting of an engine with a flat battery.

**Note (editor, not Code text):** 8.8.3–8.8.5 (same page) deal with air start systems and are not electrical; not extracted. For battery-propelled vessels see also Annex 1, 2.8 (in section 11 below). For police boats see Annex 3, 8.1.2 and 19.2 (section 18 below).

### Stopping machinery-space equipment from outside the space (15.1.1.4–15.1.1.8, p. 118)

> *[page 118]*
>
> **15.1.1.4** The following shall be capable of being stopped from outside, or remotely to, a machinery space in the event of a fire:
>
> - .1 fans within machinery space(s);
> - .2 fans feeding machinery space(s);
> - .3 pumps transferring fuel or oil;
> - .4 centrifuges; and
> - .5 any other equipment in areas identified to increase risk of fire acceleration.
>
> **15.1.1.5** Where practicable, existing vessels transitioning from MGN 280 shall meet the requirements of 15.1.1.2, 15.1.1.4 and 15.1.1.7 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.
>
> **15.1.1.6** Where practicable, existing vessels transitioning from the Brown Code shall meet the requirements of 15.1.1.4 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.
>
> **15.1.1.7** Systems fitted with automatic fans which stop in the event of a fire shall have a manual override.
>
> **15.1.1.8** Where practicable, existing vessels transitioning from the Brown Code shall meet the requirements of 15.1.1.7 by the vessel’s next renewal *[p. 119]* examination or three years after the date of entry into force of the Code, whichever is later.

### Fuel isolation: remotely operated means of closure (8.10.3, p. 68)

> *[page 68]*
>
> **8.10.3** Means shall be provided to isolate a source of fuel which may feed a fire in a machinery space. The means of closure shall be positioned outside the machinery space and shall be fitted as close to the fuel tank as possible. If the means of closure fitted is remotely operated, it shall have a manual override. A manual override on a Remotely Operated Unmanned Vessel may only be used if the vessel is alongside in port or out of the water.

## 5. Bilge pumps and bilge alarms

> *[page 79]*
>
> **11.1.1** A bilge pump shall be permanently installed, self-priming and capable of being operated with all accessways closed.

> *[page 79]*
>
> **11.1.6** To prevent pollution, any space containing potential pollutants shall not be fitted with any auto-start bilge pumps.
>
> **11.1.7** Existing vessels transitioning from Workboat Code Edition 2, MGN 280 or the Brown Code shall meet the requirements of 11.1.6 at the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.

> *[page 79]*
>
> **11.1.9** The Certifying Authority may permit an alternative means of providing efficient bilge pumping other than those described in this text, provided that full information on the bilge pumping system in place is submitted to and approved by the Certifying Authority.

> *[page 79]*
>
> **11.2.1.1** A vessel shall have at least one hand bilge pump and one engine driven or independently powered bilge pump, which shall be situated in each separate space. If two powered pumps are provided, they shall be powered by independent sources. All pumped spaces shall be capable of being drained after the failure of one pump.

### Bilge alarms (11.3, complete, p. 80)

> *[page 80]*
>
> ### 11.3 Bilge Alarms
>
> **11.3.1** A bilge alarm shall be fitted:
>
> - .1 in any watertight compartment containing propulsion machinery; and
> - .2 in any other compartment where there is a risk of accumulation of bilge water, or where the ingress of water may not be readily seen.
>
> **11.3.2** Existing vessels transitioning from the Brown Code shall meet the requirements of 11.3.1 at the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.
>
> **11.3.3** Where a bilge alarm is fitted it shall be audible from the control position(s) and be capable of being heard in all anticipated weather and operational conditions. For all manned vessels where more than one bilge alarm is fitted, a visual alarm indication shall also be visible at the control position(s).
>
> **11.3.4** All Remotely Operated Unmanned Vessels shall have a visual alarm indication replicated at the control position(s) for all bilge alarms fitted.

**Note (editor, not Code text):** Section 11 contains no clause on the power supply of a bilge alarm or of an electric bilge pump, other than the requirement in 11.2.1.1 that two powered pumps "be powered by independent sources". For Remotely Operated Unmanned Vessels see Annex 2, 3.1 (section 17 below).

> *[page 133]*
>
> **16.4.2.5** Where a vessel has two independent power bilge pumps fitted (see 11.2.1.1), one of these pumps may be used as a fire pump where an accessible change-over arrangement is fitted. The ability to remove accumulated fire extinguishing water shall not be compromised, and contaminated bilge water shall not be pumped onto a fire.

## 6. Navigation lights

### Section 18 (text, p. 140)

> *[page 140]*
>
> ## 18 Navigation Lights, Shapes and Sound Signals
>
> The purpose of this section is to set out requirements for navigation lights, shapes and sound signalling appliances.
>
> **18.1** All vessels shall comply with the requirements of the Merchant Shipping (Distress Signals and Prevention of Collisions) Regulations 1996 (SI 1996 No. 75), as amended.
>
> **18.2** Where full compliance with 18.1 is impracticable and this is demonstrated to the satisfaction of the Certifying Authority, an application to the Administration shall be submitted by the Certifying Authority for consideration of equivalent safety standard(s).71 This shall take account of the nature of the operation of the vessel concerned.
>
> **18.3** As provided for in rule 33(b) of the COLREGS, a vessel of less than 12 metres in length shall not be obliged to carry the sound signalling appliances required by SI 1996 No. 75, as amended but if not, the vessel shall be provided with some other means of making an efficient sound signal.
>
> **18.4** Table 18.4 is a summary table of common navigation lights, shapes and sound signalling appliance requirements. This Table is not exhaustive, does not cover all possible operations, and is for guidance only.
>
> It is the responsibility of the vessel owner/operator to ensure that the vessel fully complies with SI 1996 No. 75, as amended.

**Note (editor, not Code text):** Table 18.4 "Common navigation lights, shapes and sound signalling appliance requirements" (pp. 141–142) only partly survives extraction. The block below is the raw extractor output, not a reconstruction: cell boundaries in the "7m – 12m" row are ambiguous, superscript note references are fused to words (for example "sidelights1, 2", "Required5, 7"), and the numbered notes print their number on a separate line. Check anything taken from it against pages 141–142 of the PDF. The Code itself says the table "is for guidance only" (18.4).

```text
      Table 18.4 ─ Common navigation lights, shapes and sound signalling appliance
                                    requirements

Overall      Power driven vessels when          At anchor3     Not under       Aground        Sound
length       underway                                          command6                       signalling
                                                                                              appliances
Less         All round white + sidelights1, 2    Required 4,5 Not              Not            Means to make
than 7m                                                       required 9       required       an efficient
                                                                                              sound signal
                                                                                              required
7m – 12m     All round white + sidelights1       Required5      Not            Not            Means to make
             or                                                 Required 9     required       an efficient
                                                                                              sound signal
                                                                                              required
              Masthead + sidelights1
             +
               stern light or

             (if lights have to be offset
             from centreline) combined
             lantern sidelights plus either
             all round white or masthead
             and stern light
12m – 20m Masthead + sidelights +                Required5      Required5, 7   Required5,7,8 Whistle
          stern light                                                                        required
20m – 24m Masthead + sidelights +                Required       Required       Required 8    Whistle and bell
           stern light                                                                       required approved
                                                                                             by UK nominated
                                                                                             bodies

  1
            Range of sidelight is 1 mile.
  2
            Vessels with a maximum speed of 7 knots shall, if practicable, show sidelights.
  3
            By night a round white light where most visible. By day one black ball (0.6 metres
            in diameter) in the fore part.
  4
            Compliance with point 3 is only required when anchored in or near a narrow
            channel, fairway, anchorage or where other vessels normally navigate.
  5
            Size of the daytime shapes may be reduced commensurate with vessel size.
  6
            A vessel not under command shall exhibit:
               (i) two all-round red lights in a vertical line where they can best be seen;
               (ii) two balls or similar shapes in a vertical line where they can best be seen;
               (iii) when making way through the water, in addition to the lights prescribed in
                     this paragraph, sidelights and a stern light.
  7
            The distances for the lights may be reduced to one metre apart and two metres
            above the hull (weather deck).
  8
            By night two round red lights in a vertical line two metres apart, plus a round white
            light (see point 3). By day three black balls (0.6 metres diameter) in a vertical line,
            1.5 metres apart.
  9
            Vessels of less than 12 metres in length which are engaged in diving operations
            shall exhibit the lights and shapes prescribed in point 6.
  Notes

  a         Sidelights and stern light shall have a range of 2 miles unless indicated
            otherwise.

  b         All round white lights, lights used at anchor and where not under command shall
            have a range of 2 miles

  c         Vessels of 7 to 12 metres shall have a masthead light range of at least 2 miles.
    Vessels of 12 up to 20 metres shall have a masthead light range of at least 3
    miles. Vessels of 20 to 24 metres shall have a masthead light range of at least 5
    miles.

d   For open boats vertical height shall be measured from the gunwale. For rigid
    inflatable boats, inflatable boats and boats fitted with a buoyant collar vertical
    height shall be measured from the top of the collar or tubes.
```

### Power supply and failure indication

**Note (editor, not Code text):** Section 18 says nothing about the electrical supply to navigation lights or about failure indication, and no other clause of the main Code requires a navigation-light failure alarm or indicator. The only supply provision is 9.7.3 (emergency power supplies to navigation lights and navigation equipment, where installed, to last a minimum of 3 hours) – see `electrical.md`. For police boats see Annex 3, 13.5.2 (section 18 below). For ROUVs the remote operator must be able to operate the navigation lights: Annex 2, 7.4.1.3 (section 17 below).

## 7. Signalling lamp, searchlight, compass light

> *[page 117]*
>
> **14.12.1** Vessels certified to operate in area category of operation 0, 1, 2, 3 or 5 shall be provided with a waterproof and electric signalling lamp and either:
>
> - .1 a waterproof and electric signalling lamp; and
> - .2 a searchlight; or
> - .3 a portable daylight signalling lamp with searchlight capability.

**Note (editor, not Code text):** 14.12.1 is reproduced as printed; "a waterproof and electric signalling lamp" appears both in the lead-in and as item .1.

> *[page 144]*
>
> **19.2.7** For vessels certified to operate in area category of operation 0, 1, 2 , 3 or 5, a compass light shall be fitted.

> *[page 144]*
>
> **19.4.1** A vessel shall be equipped with a waterproof electric lamp suitable for signalling.

### Pilot boats (section 27 table entry, p. 177)

**Note (editor, not Code text):** In section 27 the additional requirements for pilot boats are set out in a list keyed to the section of the Code they modify; the left-hand "14.12" below is that key, not a clause number of its own.

> *[page 177]*
>
> **14.12** A searchlight shall be provided which is permanently mounted so as to be capable of illuminating the pilot boat’s side in way of the pilot ladder or the sea area around the boat.

## 8. Emergency lighting, emergency and back-up power, general alarm

**Note (editor, not Code text):** The governing clauses are 9.2 (lighting on different final circuits), 9.3.1.1 and 9.3.1.5 (back-up batteries) and 9.7 (emergency lighting; emergency supply to fixed radio; emergency supply to navigation lights and navigation equipment) – all in `electrical.md`. The main Code does not use the term "emergency source of power" as a defined installation and does not require an emergency generator or emergency switchboard. Related clauses elsewhere:

> *[page 151]*
>
> **21A.2.8** An electric lighting system shall be installed which is capable of supplying adequate light to all enclosed accommodation spaces.

### General alarm (14.6, pp. 114–115)

> *[page 114]*
>
> ### 14.6 General Alarm
>
> **14.6.1** A vessel shall have a general alarm where it:
>
> - .1 is operating in area categories of operation 0, 1 or 2; and
> - .2 is carrying 16 or more persons on board; or
> - .3 has total installed power (propulsion and electrical generation) greater than 750 kW.
>
> *[page 115]*
>
> **14.6.2** A general alarm shall be audible in all parts of a vessel.

**Note (editor, not Code text):** 14.6 does not state how the general alarm is to be powered.

### Alternative heading device to be independent of main power (19.2.2, p. 143)

> *[page 143]*
>
> **19.2.2** Any alternative arrangements to 19.2.1 (e.g. a Transmitting Magnetic Heading Device) may be considered on a case-by-case basis and approved at the discretion of the Certifying Authority. Alternative arrangements shall be of an equivalent standard to a magnetic compass, and shall at a minimum:
>
> - .1 be independent of the vessel’s main power supply;
> - .2 have means of determining the ship’s heading;
> - .3 have means of displaying the ship’s heading at the control position(s); and
> - .4 have means of correcting headings and bearings to true at all times (e.g. a valid deviation card).

## 9. Fire detection and fire-related electrical provisions

### Detection (15.6, complete, pp. 125–126)

> *[page 125]*
>
> ### 15.6 Detection
>
> #### 15.6.1 General
>
> **15.6.1.1** All fire and gas detectors shall at a minimum be maintained and tested in accordance with the manufacturer’s recommendations.
>
> #### 15.6.2 Fire detection
>
> **15.6.2.1** Fire detectors complying with EN 54 shall be fitted in the following locations:
>
> - .1 machinery space(s);
> - .2 accommodation spaces;
> - .3 all spaces containing open flame, gas or liquid fuel appliances;
> - .4 all areas of concentrated electrical equipment; and
> - .5 all other areas as identified by the Certifying Authority as being at risk from fire.
>
> **15.6.2.2** Fire detector(s) shall be of an appropriate type to respond to potential hazard(s) e.g. smoke, flame.
>
> **15.6.2.3** Where a fire detector(s) is fitted it shall be audible from the space(s) concerned, the accommodation space(s) and the control position(s), and be capable of being heard with doors closed, machinery running and in all anticipated weather and operational conditions.
>
> **15.6.2.4** Machinery spaces shall be fitted with fire detector(s) which detect smoke and heat, or flame.
>
> #### 15.6.3 CO Detection
>
> **15.6.3.1** Where open flame, gas or liquid fuel appliances are installed in, or adjacent to accommodation areas, a carbon monoxide (CO) detector(s) *[p. 126]* shall be fitted in accordance with the manufacturer’s instructions for detection56. See MIN 698.
>
> **15.6.3.2** Where a CO detector(s) is fitted it shall be audible from the space(s) concerned, the accommodation space(s) and the control position(s) be capable of being heard with doors closed, machinery running and in all anticipated weather and operational conditions.
>
> **15.6.3.3** A CO detector(s) shall be provided in spaces where exhaust gases may accumulate in the event of an exhaust leak.
>
> #### 15.6.4 Hydrocarbon Gas Detection
>
> **15.6.4.1** Any space which contains gas consuming appliances or into which flammable gas may be leak or accumulate, shall be provided with a hydrocarbon gas detector and alarm. The hydrocarbon gas detector and alarm shall be designed to comply with a standard relating to electrical equipment in hazardous areas. (See MIN 698)

**Note (editor, not Code text):** 15.6 contains no clause on the power supply of fire, CO or gas detectors (no requirement for a second or emergency supply is stated). Standards listed by MIN 698 against 15.6 are in section 19 below.

### Means of escape from machinery or battery spaces (15.7.5, p. 126)

> *[page 126]*
>
> **15.7.5** Two separate means of escape shall be provided in:
>
> - .1 accommodation spaces containing sleeping bunks;
> - .2 any spaces identified by the Certifying Authority as being at high risk from fire; and
> - .3 machinery or battery spaces except where:
>   - .1 usually unmanned during normal operation;
>   - .2 any person entering and moving about the space is within 5 metres of the entrance at all times;
>   - .3 the entrance gives ready escape, at all times, in the event of fire.

### Fire control and safety plan (15.8, p. 127)

> *[page 127]*
>
> ### 15.8 Fire Control and Safety Plan
>
> **15.8.1** Vessels shall have a fire control and safety plan(s) which shall be prominently displayed at the control position(s).
>
> **15.8.2** The fire control and safety plan(s)5758 shall detail the following:
>
> - .1 the type and position of all fire appliances;
> - .2 the location of fire detectors;
> - .3 locations and means of control of systems and openings which shall be closed down in a case of a fire;
> - .4 a procedure for persons on board to follow prior to or in event of activation of the fixed fire extinguishing system;
> - .5 means of escape and any additional access points;
> - .6 the location(s) of life-saving appliances; and
> - .7 the location(s) of embarkation stations and muster points.
>
> **15.8.3** The fire control and safety plan(s) shall be kept up to date.
>
> *Footnote 57 (p. 127):* Symbols used on the fire control and safety plan(s) shall comply with a recognised international standard where applicable.
>
> *Footnote 58 (p. 127):* Vessel owners/operators shall be aware that some foreign flag administrations may also require fire control and safety plan(s) to be verified by the Certifying Authority.

### CO2 extinguishers where there is a risk of electrical fire (16.3.2.1, p. 131)

> *[page 131]*
>
> **16.3.2.1** Portable carbon dioxide (CO2) fire extinguishers may only be located in accommodation spaces63 where there is a risk of an electrical fire. The owner/operator shall consider the volume of carbon dioxide that could be released and the associated requirement for an appropriate means of ventilation in the event of discharge.
>
> *Footnote 63 (p. 131):* If a graphical symbol is used, it must be explained in the owner’s manual.

### Fixed fire-extinguishing system discharge alarm (16.4.1.6–16.4.1.7, p. 132)

> *[page 132]*
>
> **16.4.1.6** Where activation of the fixed fire extinguishing system is automatic, or the cylinders containing extinguishing media are located within the machinery space, a visual alarm shall be displayed outside the machinery space and at the control position(s) during discharge of fire extinguishing media.
>
> **16.4.1.7** Existing vessels transitioning from Workboat Code Edition 2, MGN 280 or the Brown Code shall meet the requirements of 16.4.1.6 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.

## 10. Radio and navigation equipment and their power supply

### GMDSS functional requirements (17.1, p. 134)

> *[page 134]*
>
> ### 17.1 The Global Maritime Distress and Safety System (GMDSS)
>
> **17.1.1** For all vessels, the GMDSS Sea Area(s) that the vessel is permitted and equipped to operate in (see Table 17.2.1) shall be stated on the Certificate.
>
> **17.1.2** All vessels shall be equipped with a continuously available communication system for use in the GMDSS Sea Area, which shall provide capabilities for at least the following maritime distress and safety communications (see also MIN 698):
>
> - .1 Ship-to-shore distress alerts/calls by two independent means;
> - .2 Shore-to-ship distress relay alerts/calls;
> - .3 Ship-to-shore, shore-to-ship and ship-to-ship search and rescue co--ordinating communications;
> - .4 Ship-to-shore transmission of Maritime Safety Information (MSI);
> - .5 Receipt of shore-to-ship broadcasting of Maritime Safety Information; and
> - .6 Ship-to-shore, shore-to-ship and ship-to-ship general communications.
>
> **17.1.3** Exceptions to 17.1.2 are:
>
> - .1 Vessels certificated to operate in area category of operation 4, 5 or 6, which can obtain up to date navigation and weather information by other means, are not required to be able to receive MSI by a communication system for use in the GMDSS.
> - .2 Vessels certificated to operate in area category of operation 6 only are not required to have a second means of transmitting ship to shore distress alert if the vessel is equipped with an alternative effective means of distress alerting (visual or non-GMDSS) that is approved by the Certifying Authority.

### Carriage requirements (17.2, pp. 134–135)

> *[page 134]*
>
> ### 17.2 Carriage Requirements by GMDSS Sea Areas
>
> **17.2.1** The minimum radiocommunication equipment carriage requirements based on the GMDSS Sea Area(s) in which the vessel is operating are indicated in Table 17.2.1.
>
> **17.2.2** If a vessel’s area category of operation changes the radiocommunication equipment fitted and carriage requirements shall be re-assessed and approved by the Certifying Authority for compliance with 17.2.1.
>
> *[page 135]*
>
> **17.2.3** Existing vessels transitioning from Workboat Code Edition 2, MGN 280 or the Brown Code shall meet the requirements of 17.2 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.

**Note (editor, not Code text):** Table 17.2.1 "Carriage Requirements by GMDSS Area" (p. 136) did not survive text extraction: it is a wide table with merged cells and "or" links between rows, and the extracted values cannot be attributed reliably to columns. It is not reproduced. Consult page 136 of the PDF. The notes printed under the table (p. 137) did survive and follow.

```text
1        Number required to be fitted.
Note A   Vessels in Sea Area A1 in area category of operation 3 and 4 where visual or
         other non-GMDSS means of alerting is ineffective, an EPIRB is recommended to
         be carried.
Note B   This is recommendatory only in Sea Area A1 for area category of operation 4, noting
         that the vessel should be on a voyage of <12 hours, outside this duration a NAVTEX
         shall be fitted.
Note C   Within UK waters no listening watch is conducted on MF by HM Coastguard, therefore
         alerting via MF DSC would be required.
Note D   For guidance on iridium satellite distress system, see MIN 698.

R        Recommended for area category of operation 5 where visual or other non-GMDSS
         means of alerting is considered to be ineffective e.g. if a vessel is working in bays with
         high cliffs that may impede the operation of the VHF.
C1       A carriage requirement where up to date navigation and weather information cannot
         be reliably obtained by other means as noted in 17.1.3.1.
C2       Recommended where visual or other non-GMDSS means of alerting is considered to
         be ineffective.
C3       Recommended where up to date navigation and weather information cannot be
         reliably obtained by other means (see 17.1.3.1).
```

### Radio installation, including battery supply (17.3, complete, p. 135)

> *[page 135]*
>
> ### 17.3 Radio Installation
>
> **17.3.1** Where practicable, aerials shall be mounted on the highest point on the vessel. A Certifying Authority may accept alternative locations that provide at least equivalent levels of performance.
>
> **17.3.2** In UK areas where transmission quality may be reduced, vessel owners/operators shall consider alternative radio communications such as Medium Frequency (MF) or mobile satellite communications systems. Vessel owners/operators shall consider Table 17.2.1 Note C and, if required, seek advice from the Administration on whether such equipment should be carried.
>
> **17.3.3** All radio installations shall be located to aid operational availability and be protected against damage.
>
> **17.3.4** Fixed radio installation(s) shall be clearly marked with the vessel’s call sign, any other codes applicable to the use of the radio, and a Maritime Mobile Service Identity (MMSI).
>
> **17.3.5** Fixed radio installation(s) shall have a clear summary of the radio distress, urgency and safety procedures displayed in full view of the radio operating position(s).
>
> **17.3.6** Where batteries are used for the electrical supply to radio equipment, an alternative power supply shall be provided by either charging facilities which shall be capable of recharging batteries to required minimum capacity within 10 hours, or a back-up battery of capacity sufficient for the voyage.
>
> **17.3.7** The battery electrical supply to radio shall be located in a position not likely to flood in normal operations or in the event of minor damage to the vessel, and shall be arranged so that radio communications, as far as practicable, are not interrupted in adverse conditions including extremes of temperature and harmful effects of water.
>
> **17.3.8** When fully charged, the batteries shall provide at least the minimum required hours of operation to ensure effective use of the GMDSS installation.

**Note (editor, not Code text):** The Code does not use the phrase "reserve source of energy". Its equivalent provisions are 17.3.6–17.3.8 above and 9.7.2 (emergency power supply to fixed radio equipment, where installed, to last a minimum of 3 hours; recommended otherwise) in `electrical.md`. 17.3.8 refers to "the minimum required hours of operation" without stating a figure.

### Portable VHF (17.4, pp. 135 and 137)

> *[page 135]*
>
> ### 17.4 Portable VHF Radio
>
> **17.4.1** A vessel shall carry at least one portable VHF radio fitted with a Digital Selective Calling (DSC) facility. See MIN 698.

> *[page 137]*
>
> **17.4.2** A portable VHF radio shall be capable of operation on Channel 16 and at least one additional voice channel in the international VHF marine band.
>
> **17.4.3** A portable VHF radio shall have brief and clear operating procedures provided if not already printed on the casing.
>
> **17.4.4** A portable VHF radio shall have means to attach to clothing or a lanyard with a low breaking strain safety link.
>
> **17.4.5** A portable VHF radio and spare batteries shall be protected against water damage, either by design or by a waterproof cover, to a depth of 1 metre for a period of 5 minutes.
>
> **17.4.6** A portable VHF radio, batteries and any waterproof covers shall not have any sharp projections that might damage a survival craft.
>
> **17.4.7** A vessel shall carry charging facilities or spare batteries able to provide at all times at least 8 hours of portable VHF radio operation. Batteries or seals shall be marked with an expiry date by the manufacturer and shall be in date.
>
> **17.4.8** Where a vessel is equipped with more than one liferaft, it shall carry one portable VHF per liferaft.
>
> **17.4.9** Existing vessels transitioning from Workboat Code Edition 2, MGN 280 or the Brown Code shall meet the requirements of 17.4.8 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.

### EPIRB, personal devices, testing, survey (17.5–17.10, pp. 137–139)

> *[page 137]*
>
> ### 17.5 Emergency Position Indicating Radio Beacon (EPIRB)
>
> **17.5.1** Vessels required to carry a 406 MHz EPIRB (see Table 17.2.1) shall be installed in a location so that it is capable of floating free and activating automatically if the vessel sinks. This location shall also be easily accessible so that it can be manually released and placed in a liferaft.
>
> *[page 138]*
>
> **17.5.2** Manned vessels operating in area category of operation 0 shall carry a second EPIRB stowed in an accessible place, where it is capable of being placed in a liferaft and need not be capable of floating free.
>
> **17.5.3** All EPIRBs shall be maintained in accordance with the manufacturer’s recommendations. Batteries shall be replaced as required by a manufacturer approved service station.
>
> **17.5.4** All EPIRBs shall meet the mandatory registration requirements as detailed in MGN 665 (M+F), as amended66. See MIN 698.
>
> *Footnote 66 (p. 138):* MGN 665 (M+F) Registration of EPIRBs and 406 MHz PLBs used in the maritime environment.

> *[page 138]*
>
> **17.7.1** A vessel owner/operator shall ensure that the radio equipment is tested and operating effectively prior to departure. Equipment shall be maintained regularly according to the manufacturer’s instructions. Additionally, for Remotely Operated Unmanned Vessels testing shall be carried out following any power or communications outage either on the Remotely Operated Unmanned Vessel or at the Remote Operation Centre.

> *[page 139]*
>
> ### 17.9 Ships’ Radio Licence
>
> **17.9.1** A vessel shall be issued with a valid Ships’ Radio Licence by the relevant authority70.
>
> ### 17.10 Ships’ Radio Survey
>
> **17.10.1** Where a vessel is fitted with GMDSS radio equipment, the vessel owner/operator shall undertake a survey of the radio installation every 5 years. The survey shall be undertaken by an organisation authorised by the Administration to perform a survey of code vessel radio equipment. A Statement of Compliance may be issued by the authorised organisation upon successful completion of the radio survey.
>
> *Footnote 70 (p. 139):* The issue and enforcement of these licences is the responsibility of OFCOM.

### Navigation equipment (section 19, pp. 143–145)

> *[page 143]*
>
> **19.1.1** All navigational equipment shall be routinely tested and maintained in accordance with the manufacturer’s instructions.

> *[page 143]*
>
> **19.2.1** A vessel shall be fitted with a properly adjusted suitable magnetic marine compass with consistent deviation72.
>
> *Footnote 72 (p. 143):* Consistent deviation is considered to be when there has been no appreciable change observed within the two years preceding the date of inspection by the Master.

> *[page 143]*
>
> **19.2.3** The compass, alternative device or a repeater:
>
> - .1 shall be clearly readable at all times at the main steering position; and
> - .2 means shall be provided for taking bearings as nearly as practicable over an arc of the horizon of 360 degrees.73
>
> **19.2.4** Each magnetic compass shall be properly adjusted and its deviation card available at all times. Magnetic compasses shall be adjusted when:
>
> - .1 they are first installed;
> - .2 they become unreliable;
> - .3 the vessel undergoes structural repairs or alterations that could affect its permanent and induced magnetism;
> - .4 electrical or magnetic equipment close to the compass is added, removed or altered; or
>
> *[page 144]*
>
> - .5 a period of two years has elapsed since the last adjustment and a record of actual compass deviations has not been maintained, or the recorded deviations are excessive or when the compass shows physical defects.

> *[page 144]*
>
> **19.3.4** Electronic Chart Display and Information System (ECDIS) or an electronic chart plotting system which complies with the requirements of MGN 319 (M+F) as amended, may be accepted as an alternative to the requirements of 19.3.1.

> *[page 144]*
>
> **19.5.1** All vessels shall be fitted with an echo sounder, or other effective means to measure the available depth of water.

> *[page 145]*
>
> **19.7** Additional Navigational Equipment requirements for vessels certified to operate in area category of operation 0, 1 or 2
>
> **19.7.1** A vessel which is certified to operate in area category of operation 0, 1 or 2 shall be equipped with:
>
> - .1 an electronic position fixing system GPS (global navigation satellite system), or a terrestrial radio-navigation system, or other automatic means suitable for use at all times throughout the intended voyage);
> - .2 a distance measuring log (except where the navigational equipment in paragraph 19.7.1.1 provides reliable distance measurements in the area of operation of the vessel);
> - .3 a 3 cm radar on an appropriate standard (MIN 698) shall be fitted. Radars for vessels designed to operate at speeds over 30 knots shall comply with the MER. Where radar is equipped with automatic target tracking then a suitable transmitting heading device shall be fitted75; and
> - .4 a suitable Automatic Identification System (AIS) transceiver (see MIN 698 for installation and maintenance guidelines).
>
> **19.7.2** Existing vessels transitioning from MGN 280 or the Brown Code shall meet the requirements of 19.7.1 by the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.
>
> *Footnote 75 (p. 145):* Additionally, vessels that are operated at high speed are recommended to be provided with an electronic chart system to satisfy chart carriage requirements as in 19.3, complying at least with the specifications required by the SeaFish Industry Authority (SFIA), see also section 19.3.4 and MGN 319 as amended.

## 11. Battery systems

**Note (editor, not Code text):** General battery requirements (battery system, terminals, charging, disconnect switch, stowage, ventilation) are in 9.3 – see `electrical.md`. Section 9 states that it "does not include requirements for lithium-ion batteries and lead-acid batteries used as a source of power for propulsion, these are detailed in Annex 1". The main Code has no separate clause for lithium-ion batteries used only as service (house) or starting batteries; Annex 1, 2.2.4 says batteries "are permitted to be used as emergency batteries or engine start batteries". MGN 550 (in `lithium.md`) is guidance for any vessel fitted with lithium-ion batteries.

### Definitions (section 2, pp. 17–29)

> *[page 17]*
>
> “Battery box” means a dedicated box of steel or other equivalent material, in which a battery is located;

> *[page 17]*
>
> “Battery-electric” means, in the context of this Code, a vessel with a propulsion motor which can be powered by batteries only;

> *[page 17]*
>
> “Battery-hybrid” means, in the context of this Code, a vessel with a propulsion system that can be powered by both fuel and batteries;

> *[page 17]*
>
> “Battery Management System” or “BMS" means an electronic device which performs the role of maintaining the safe charging and discharging of lithium-ion batteries or lead-acid batteries. A Battery Management System calculates SOC and SOH and communicates this to the Power Management System;

> *[page 17]*
>
> “Battery room” means a dedicated room of steel or other equivalent material with A0 fire integrity in which a battery is located;

> *[page 17]*
>
> “Cell” means a single electrochemical unit in its simplest form, typically packaged in metal cylinders; or flat, rectangular metal or plastic cases (prismatic cells), or heat-sealed foil pouches;

> *[page 18]*
>
> “Charging point” means the location on a vessel where charging cables can be connected to charge lithium-ion batteries or lead-acid batteries using shore-side power, a mother vessel or platform-based facility;

> *[page 19]*
>
> “Critical equipment” means any equipment or system which, if it fails, would result in the unsafe operation of the vessel, and compromise the safety of other water users, and the safety of the marine environment;

> *[page 20]*
>
> “Engine space” and “engine box” means any space which contains internal combustion engine(s) or propulsion motor(s);

> *[page 20]*
>
> “Energy Management System” (EMS) means an electronic system which coordinates lithium-ion battery or lead-acid battery systems and communicates SOC, SOH and power capability to the PMS. The EMS may exist either as a separate control system or be synonymous with the PMS;

> *[page 21]*
>
> “High voltage” means an electrical system with a minimum output of 1000V AC or 1500V DC (See MIN 698);

> *[page 21]*
>
> “High voltage interlock loop” (HVIL) means a system which performs the role of checking all high-voltage connections are safely in place before allowing the contactors, or other key parts *[p. 22]* of a high-voltage system, to be engaged. A HVIL also checks that the battery is disconnected from the main electrical system before charging is initiated;

> *[page 22]*
>
> “Lead-acid battery” means a rechargeable battery which uses lead and sulphuric acid;

> *[page 22]*
>
> “LEL” means lower explosive limit, which is the lowest concentration required of a gas or vapour from which ignition or an explosion can occur;

> *[page 23]*
>
> “Lithium-ion battery” means a rechargeable battery containing lithium in any chemical form;

> *[page 24]*
>
> “Machinery space” means any space which contains propelling machinery, propulsion motors, boilers, oil fuel units, steam, internal combustion engines, generators and liquid fuelled heating appliances. Spaces containing machinery of a unique or novel design may be subject to special consideration by the Administration;

> *[page 26]*
>
> “Power Management System” (PMS) means an electronic device which automatically maintains the balance between power supply and demand;

> *[page 26]*
>
> “Programmable Electronic System” (PES) means a system based on computer technology which may be comprised of hardware, software, and of input and/or output units (IEC 61508- 4:2010) (See MIN 698);

> *[page 26]*
>
> “Propulsion system” means all components that convert power into vessel movement;

> *[page 27]*
>
> “Shore charging” means where charging cables are connected to a vessel’s charging point to charge batteries using shore-side power;

> *[page 28]*
>
> “SOC” means battery state of charge which refers to the percentage of overall battery capacity remaining before the battery is exhausted;

> *[page 28]*
>
> “SOH” means battery state of health which refers to the percentage of original battery capacity stored when an aged battery is fully charged;

> *[page 28]*
>
> “Steel or other equivalent material” means any non-combustible material which, by itself or due to insulation provided, has structural and integrity properties equivalent to steel at the end of the applicable exposure to the standard fire test6;
>
> *Footnote 6 (p. 28):* E.g., aluminium alloy with appropriate insulation being such that the temperature of the inward faces of the battery box or battery room does not rise more than 200°C above the ambient temperature in 30 minutes or 60 minutes as determined by the fire endurance.

> *[page 29]*
>
> “Thermal runaway” means where a battery cell undergoes an exothermic reaction, where the heat generated is greater than the heat dissipated;

### Battery boundary with fuel tanks or accommodation (8.3.3, p. 65)

> *[page 65]*
>
> **8.3.3** Batteries used as a source of power for propulsion may share a boundary with fuel tank(s) or accommodation spaces, where the boundary is of steel or other equivalent material.

### Training (Appendix 5, section 5, p. 223)

> *[page 223]*
>
> 5. Training for lithium-ion batteries and lead-acid batteries used as a source of power for propulsion
>
> **5.1** Training requirements for the safe operation of lithium-ion batteries and lead-acid batteries used as a source of power for propulsion shall be detailed in the vessel’s operating manual and shall cover, at a minimum:
>
> - .1 normal operation;
> - .2 maintenance; and
> - .3 how to rectify common faults and issues.

### Annex 1 – Alternative Fuels and Propulsion Systems (complete, pp. 252–267)

**Note (editor, not Code text):** Annex 1 applies to vessels that use lithium-ion or lead-acid batteries "as a source of power for propulsion". Clause numbers below are Annex 1 numbers (they restart at 1) and must be cited as "Annex 1, n.n.n". In the source, 3.4.2 is followed directly by 3.4.4; there is no 3.4.3. The formula in 1.3.3 (p. 253) is shown as the extractor produced it: "Air changes per hour = α60/βγ" in mathematical italic characters; the original typographic layout of the fraction is not preserved, so check page 253 of the PDF before relying on it.

> *[page 252]*
>
> This Annex, in conjunction with MGN 550 as amended, provides all the additional information needed for vessels that use lithium-ion batteries or lead-acid batteries as a source of power for propulsion (whether exclusively, or in conjunction with diesel fuel in a battery-hybrid propulsion system) and shall be referred to alongside the main body of the Code. In this Annex lithium-ion batteries and lead-acid batteries are collectively referred to as batteries, unless where specified.
>
> Where a Certifying Authority considers it does not have the necessary expertise relating to vessels which use lithium-ion batteries or lead-acid batteries as a source of power for propulsion, the Administration shall be consulted with regard to the procedures to be adopted.
>
> ## 1 Ventilation
>
> The purpose of this section of this Annex is to provide the additional ventilation equipment and component requirements for battery-hybrid or battery-electric powered vessels, including thresholds for effective ventilation of battery boxes and battery rooms relevant to battery capacity.
>
> ### 1.1 General Requirements
>
> **1.1.1** See section 9.3.2.3 in the main body of the Code for general requirements for ventilation.
>
> **1.1.2** It is the responsibility of the vessel owner/operator to ensure that the ventilation arrangements are in accordance with the battery manufacturer’s recommendations.
>
> **1.1.3** Active or passive ventilation of battery boxes and battery rooms shall be separate from other on-board heating, ventilation or air conditioning systems.
>
> **1.1.4** Any failure or fault in a ventilation system shall activate an auditory and visual alarm at the control position(s).
>
> **1.1.5** Positive isolation devices shall be designed to remain operable in event of equipment failure or emergency conditions.
>
> **1.1.6** All batteries used for a source of power for propulsion shall be stored in battery boxes or battery rooms (see section 3.1.1 of this Annex). Battery boxes and battery rooms shall be adequately ventilated, by either passive or active ventilation, to prevent the build-up of explosive or toxic gases.
>
> **1.1.7** A power-driven active ventilator shall be connected to a back-up power source which automatically activates if the primary power source fails.
>
> *[page 253]*
>
> ### 1.2 Ventilation Equipment
>
> **1.2.1** Exhaust ducts shall, during normal operations, prevent exhaust gases, rainwater or seawater from being drawn through air intakes.
>
> **1.2.2** Ventilators and ventilation fans located within, or feeding, battery boxes and battery rooms shall be composed of Ex-rated and non-static materials and components, and shall be of a construction suitable to withstand any corrosive gases which may be produced by the batteries.
>
> **1.2.3** Dedicated active or passive ventilation ducting shall be used to discharge off-gassing from batteries to the open air and shall be located at a height above deck sufficient to prevent inadvertent downflooding if the vessel is heeled (see MIN 698).
>
> **1.2.4** Back-up batteries that power active ventilators during emergency conditions must not be stored within the area(s) that they ventilate.
>
> ### 1.3 Ventilation of Battery Boxes and Rooms
>
> **1.3.1** Batteries located in a battery box may be ventilated by either:
>
> - .1 passive ventilation, where battery off-gas would not produce an explosive atmosphere; or
> - .2 active ventilation;
>
> **1.3.2** Batteries located in a battery room shall be ventilated by active ventilation.
>
> **1.3.3** The required number of air changes per hour for a battery box or battery room shall be calculated using:
>
> 𝐴𝑖𝑟 𝑐ℎ𝑎𝑛𝑔𝑒𝑠 𝑝𝑒𝑟 ℎ𝑜𝑢𝑟 = 𝛼60/𝛽𝛾
>
> Where:
>
> α = airflow per minute (m3)
>
> β = total area of the battery box or battery space
>
> γ = height of the ceiling in the battery box or battery space
>
> A battery box or battery room shall not have less than 6 air changes per hour.
>
> **1.3.4** If a fire is detected ventilators shall stop automatically, except in the presence of an explosive atmosphere. Ventilators shall be able to continue operating safely in the presence of an explosive atmosphere.
>
> **1.3.5** For active ventilation, air inlet(s) and an exhaust outlet(s) shall be positioned to ensure effective distribution of air through the space.
>
> *[page 254]*
>
> **1.3.6** Where the required ventilation or battery storage location cannot be met due to being impracticable or unsafe, alternative arrangements providing an equivalent level of safety may be considered on a case-by-case basis by the Administration.
>
> *[page 255]*
>
> ## 2 Battery-Electric Propulsion
>
> The purpose of this section of this Annex is to provide requirements and standards for the operation, monitoring, charging, and replacement of lithium-ion batteries or lead-acid batteries used as a source of power for propulsion, and requirements for battery management, power management and cooling systems which manage and stabilise battery conditions.
>
> ### 2.1 Approval of Battery-Electric Propulsion Systems
>
> **2.1.1** The design and installation of the propulsion system and batteries shall be suitable for marine use with due consideration of humidity, temperature, degradation due to a saltwater environment and vibration. (See MIN 698).
>
> ### 2.2 Testing and Assessment of Batteries and Associated Systems
>
> **2.2.1** For newbuilds a risk assessment shall be carried out by the vessel manufacturer.
>
> For retrofitted vessels a risk assessment shall be carried out by the vessel owner/operator.
>
> The risk assessment shall be submitted to the Certifying Authority for consideration, and shall be submitted by the Certifying Authority to the Administration for approval. The risk assessment shall, at a minimum, assess all risks associated with the following components and systems:
>
> - .1 batteries;
> - .2 battery management system;
> - .3 battery box or battery room;
> - .4 spaces surrounding battery boxes or adjoining battery rooms;
> - .5 charging system;
> - .6 fuses and cables;
> - .7 switchgear
> - .8 alarms and shutdowns;
> - .9 required sensors and detectors (see section 3.2 of this Annex);
> - .10 fire suppression system;
> - .11 passive or active ventilation;
> - .12 fire extinguishers (if appropriate);
> - .13 cooling system (if installed);
> - .14 hybrid power management system (if installed);
>
> *[page 256]*
>
> - .15 interfaces with other vessel systems; and
> - .16 any sensors, detectors, safety measures or other equipment installed in excess of the requirements of the Code.
>
> The risk assessment shall consider the components of the batteries and connected systems both individually and as an entire operating unit, and shall be carried out either as part of, or in addition to, the risk assessment required in section 3.14 of the Code.
>
> **2.2.2** Batteries intended to power a vessel’s internal combustion engine or motor shall comply with a standard recognised in MIN 698.
>
> **2.2.3** Batteries intended to be used as a source of power for propulsion shall be tested at cell, module and system levels. The Administration must be satisfied that the batteries meets a standard recognised in MIN 698.
>
> **2.2.4** Batteries are permitted to be used as emergency batteries or engine start batteries.
>
> **2.2.5** An intention to test batteries shall be notified to the Certifying Authority and Administration with reasonable notice, and the Certifying Authority may require that a surveyor witness the battery tests.
>
> **2.2.6** The Administration may appoint an MCA surveyor, or other designated person, to witness battery tests.
>
> ### 2.3 General Requirements
>
> **2.3.1** A battery-electric powered vessel shall have sufficient charged capacity for its intended area category of operation. A battery-hybrid powered vessel shall be provided with a combination of sufficient charged capacity and fuel for its intended area of operation.
>
> **2.3.2** The components of batteries, connected systems and installations shall be designed to protect the vessel, other equipment and any persons on board against electrical hazards, and shall be suitable for marine use.
>
> **2.3.3** Fuses, cables and circuit breakers shall comply with a standard recognised in MIN 698.
>
> **2.3.4** Vessel owner/operators shall keep a copy (whether a hard-copy or electronic) of the battery manufacturer’s instructions for use. Where it is not practicable to keep the instructions on board, it may be retained on shore.
>
> **2.3.5** Batteries and its connections shall have ingress protection with a minimum IP44 rating which is appropriate to the risks associated with the:
>
> - .1 location in which the batteries are installed; and
> - .2 risk of ingress.
>
> *[page 257]*
>
> **2.3.6** The following information shall be clearly detailed in the operating manual, and shall be available at the control position(s). Internationally recognised signage shall be used where appropriate (see also Appendix 6 of the Code):
>
> - .1 battery cell chemistry;
> - .2 fire suppression system requirements and method of operation;
> - .3 maximum charging and discharging characteristics;
> - .4 safe upper and lower ambient temperature;
> - .5 what protective device(s) and/or safety feature(s) are installed, if applicable; and
> - .6 battery manufacturer’s name.
>
> **2.3.7** Means shall be provided to isolate the batteries from outside, or remotely to, the battery box or battery room.
>
> **2.3.8** Lead-acid batteries shall comply with the requirements of Sections 9.3.1.2, 9.3.1.5 and 9.3.2 of the Code.
>
> ### 2.4 Installation of batteries and electrical equipment
>
> **2.4.1** Battery boxes and battery rooms shall be located away from high risk factors including, but not limited to, critical components, fuel tanks, fire hazards, escape routes and life-saving apparatus, and shall not be located in front of a collision bulkhead. Where, due to the size of the vessel, this is not practicable alternative arrangements providing an equivalent level of safety may be considered on a case-by-case basis subject to the approval of the Administration.
>
> **2.4.2** Batteries approved by the battery manufacturer to be safely co-located with other equipment within a battery box or battery room may be co-located with the following:
>
> - .1 critical equipment;
> - .2 fuel tanks;
> - .3 fire hazards; and
> - .4 electrical equipment
>
> subject to completion of a risk assessment carried out by the vessel owner/operator and submitted via the Certifying Authority to the Administration for consideration and approval.
>
> **2.4.3** Batteries and the BMS shall be located in a position not likely to flood during normal operation, or in the event of minor damage (see section 9.3.2.1 of the Code).
>
> *[page 258]*
>
> **2.4.4** Batteries shall be secured firmly (such as within mounting frames) to avoid movement either during normal conditions, or when the vessel is subjected to sudden acceleration, deceleration, or a large angle of heel or trim.
>
> **2.4.5** Batteries shall be positioned and secured to minimise exposure to mechanical damage, slamming accelerations or excessive vibration.
>
> **2.4.6** Battery casing shall be composed of flame-retardant and moisture resistant materials.
>
> **2.4.7** Batteries and the BMS shall:
>
> - .1 be fully compatible with the electromagnetic emissions they will be exposed to during a vessel’s anticipated range of operating conditions; and
> - .2 not produce electromagnetic emissions that will affect the operation of all other equipment on board the vessel.
>
> **2.4.8** Batteries shall be positioned so that all parts requiring inspection or replacement whilst in service can be safely accessed.
>
> **2.4.9** Batteries shall be protected against overheating even when disconnected from a power source or isolated.
>
> **2.4.10** Means shall be provided to fully isolate a battery, and to electrically isolate a battery at the pack level for maintenance, or to address a fault, with means to lock the system off or otherwise ensure that it cannot be reactivated during maintenance.
>
> **2.4.11** Outgoing circuits from batteries shall have switchgear or equivalent means to electrically isolate the circuits.
>
> **2.4.12** An emergency power-off circuit shall be installed to allow isolation and remote stopping of batteries from outside, or remotely to, the battery box or battery room.
>
> **2.4.13** Batteries and connected systems shall be designed to remain in a safe state in event of exposure to seawater.
>
> **2.4.14** All electrical equipment associated with batteries and connected systems shall (see Section 9 of the Code):
>
> - .1 operate in all expected operating conditions;
> - .2 be watertight;
> - .3 minimise the risk of initiating fire or explosion;
> - .4 enable maintenance and repair; and
> - .5 be appropriately protected against humidity, temperature, and degradation due to seawater and vibration.
>
> *[page 259]*
>
> **2.4.15** Equipment and spares used for maintenance of batteries, connected systems and electrical equipment shall be manufacturer approved and to the satisfaction of the Certifying Authority.
>
> ### 2.5 Battery Replacement
>
> **2.5.1** A battery module or system shall be replaced where:
>
> - .1 it can no longer function safely;
> - .2 it has reached an end-of-life state; or
> - .3 the battery’s state of health (SOH) or C-rate capability has declined below the minimum level needed to deliver the required vessel performance.
>
> **2.5.2** Where batteries used as a source of power for propulsion are replaced they must be of an equivalent type, and shall be fully compatible with all on-board systems. New and old batteries must not be connected in parallel.
>
> **2.5.3** Where batteries used as a source of power for propulsion are replaced with a type which is not equivalent it must be treated as a new installation, and a survey shall be carried out to the satisfaction of the Certifying Authority (see 3.14.2 of the Code).
>
> **2.5.4** Vessel owners/operators shall comply with the requirements for end-of -life disassembly and recycling of lithium-ion batteries as set out in MGN 550, as amended.
>
> ### 2.6 Battery Boxes and Battery Rooms
>
> **2.6.1** Batteries used as a source of power for propulsion, as part of a battery-electric or battery-hybrid system shall be located in battery boxes or battery rooms as set out in section 1.3.1 of this Annex.
>
> **2.6.2** Ventilation requirements for battery boxes and battery rooms are detailed in section 1.3 of this Annex.
>
> **2.6.3** Electrical equipment shall, as far as practicable, be located in non-hazardous areas. Only electrical equipment required either for operational reasons, or for lighting within the space itself may be installed within battery boxes, battery rooms or ventilation exhaust ducts, and shall not contribute any additional overall fire risk (see MIN 698). Such equipment shall be Ex-rated and IIC atmosphere certified.
>
> **2.6.4** Where size allows, electrical equipment shall not be located within 1.5 m of battery box or battery room ventilation outlets.
>
> **2.6.5** Batteries which meet the safe co-location requirements of section 2.4.2 of this Annex are not required to meet the requirements of section 2.6.3 of this Annex.
>
> *[page 260]*
>
> **2.6.6** Light fittings in a battery box or battery room shall be appropriately protected (e.g. by glass) to reduce the risk of sparking. Light fittings shall be isolated if the protection fails.
>
> **2.6.7** Openings to battery boxes or battery rooms where exhaust gas build-up is a risk shall be gas-tight. Openings shall not be located next to spaces containing combustible or flammable materials.
>
> **2.6.8** Battery boxes and battery rooms shall be kept clean and clear of oily waste.
>
> **2.6.9** The ambient temperature of a battery box or battery room shall be monitored by the Battery Management System, Energy Management System and Power Management System, as appropriate, to allow management of the battery system. The ambient temperature of a battery box or battery room shall be displayed at the control position(s).
>
> **2.6.10** A walk-in battery room shall meet the means of escape requirements set out in Section 15.7 of the Code.
>
> **2.6.11** Battery boxes and battery rooms shall not form a means of access to any other compartment, or form part of an escape route.
>
> **2.6.12** Where battery modules or systems are contained within gastight containers, a safety pressure relief valve or weak point must be included within the container design. A pressure relief valve or weak point shall vent to open air.
>
> ### 2.7 Signage and Training
>
> **2.7.1** Safety warning signs shall be displayed outside battery boxes and battery rooms detailing that:
>
> - .1 appropriate precautions are to be taken when opening or entering this space;
> - .2 naked lights, smoking and sources of ignition are not permitted within or outside the entrance of a battery box or battery room or ventilation discharge points; and
> - .3 no unauthorised personnel are permitted to enter or open battery boxes or battery rooms.
>
> **2.7.2** Batteries, high voltage equipment, battery systems and compartments shall be adequately labelled using internationally recognised symbols, where available.
>
> **2.7.3** A record of the battery, Battery Management System, Power Management System and Energy Management System specifications for operation (e.g. maximum temperature or discharge rates) shall be stored in a known accessible location.
>
> **2.7.4** The following documents shall be stored at the control position(s):
>
> *[page 261]*
>
> - .1 a manual detailing standard operating, maintenance and emergency procedures for the batteries and connected systems; and
> - .2 a management plan for the lifetime of the batteries (including disposal).
>
> **2.7.5** There shall be at least one person on board the vessel who is trained in the range of alarms produced by the battery, Battery Management System and Power Management System/Energy Management System, the meaning of the alarms and any required action(s). For Remotely Operated Unmanned Vessels this person(s) shall be in the Remote Operation Centre.
>
> **2.7.6** All crew on board a vessel, and all Remote Operators at a Remote Operation Centre shall be trained in the vessel’s emergency procedures relating to batteries, the Battery Management System, Power Management System/Energy Management System.
>
> ### 2.8 Starting and Stopping of Propulsion Systems
>
> **2.8.1** Where the sole means of starting the propulsion system is by batteries there shall be a spare battery to provide back-up power for starting of the propulsion system. Charging facilities for the spare battery shall be available.
>
> **2.8.2** The vessel owner/operator shall have a contingency plan in place which details actions to be taken if the designated back-up power source fails.
>
> ### 2.9 Battery and Power Management Systems
>
> **2.9.1** All vessels which use batteries as a source of power for propulsion shall have a Battery Management System and a Power Management System and Energy Management System installed, details of which shall be submitted via the Certifying Authority to the Administration for consideration and approval. If a Battery Management System is replaced, or has its programming significantly altered, details of the replacement or reprogramming shall be submitted via the Certifying Authority to the Administration for reconsideration and approval.
>
> **2.9.2** A Battery Management System shall be required to detect, monitor, respond and produce alarms to, at a minimum, the following operational conditions:
>
> - .1 voltage (at cell, module and system level);
> - .2 temperature (at cell, module and system level); and
> - .3 current (at string level).
>
> **2.9.3** A Battery Management System shall, at a minimum, calculate, transmit and display the following at key locations (including the control position(s)):
>
> - .1 State of Charge (SOC); and
> - .2 State of Health (SOH) estimate.
>
> *[page 262]*
>
> **2.9.4** An alarm shall be produced at the control position(s) if any of the following occurs:
>
> - .1 loss of communication between the Battery Management System and Energy Management System or Power Management System;
> - .2 Battery Management System failure;
> - .3 the cooling system (if installed) develops a fault or fails;
> - .4 the Battery Management System has disconnected a battery pack(s);
> - .5 the Battery Management System operates a battery in a derated condition;
> - .6 low remaining battery charge;
> - .7 ambient temperature in the battery box or battery room exceeds a specified level, which shall not exceed the peak operating temperature as specified by the battery manufacturer;
> - .8 a build-up of explosive gases are detected (as per the requirements of Section 3.2.2 of this Annex).
>
> **2.9.5** A Battery Management System shall record atypical event data and diagnostic information and shall report the occurrence of such an event to the control position(s).
>
> **2.9.6** A Battery Management System shall be tested and inspected as per the manufacturer’s requirements. The Battery Management System manufacturer must supply testing and inspection requirements for annual maintenance.
>
> **2.9.7** A Battery Management System, including all its components, shall be protected against impact or falling objects.
>
> **2.9.8** A Battery Management System or Power Management System shall provide an indication at the control position(s) when servicing of the batteries, ventilation, fire suppression and connected systems is due.
>
> **2.9.9** A Battery Management System shall maintain balancing of cell voltage at module and system levels.
>
> **2.9.10** Where a Battery Management System acts to isolate a battery string(s) or module(s) this shall be communicated with the Energy Management System or Power Management System to ensure that:
>
> - .1 the battery system is not overloaded; and
> - .2 the correct remaining range is displayed at the control position(s).
>
> **2.9.11** It is strongly recommended that a Battery Management System or Power Management System shall log battery usage history, warnings and faults.
>
> *[page 263]*
>
> **2.9.12** A Battery Management System shall have a backup source of power.
>
> **2.9.13** For battery-hybrid propulsion systems the Power Management System shall balance both the diesel and battery power sources to ensure system stability and effective load-sharing.
>
> ### 2.10 Charging of Lithium-ion Batteries and Lead-Acid Batteries
>
> **2.10.1** A vessel with a battery-electric propulsion system shall charge its batteries:
>
> - .1 using shore charging;
> - .2 from a mother vessel; or
> - .3 from a platform-based facility.
>
> **2.10.2** A vessel with a battery-hybrid propulsion system shall charge its batteries by:
>
> - .1 shore charging; and/or
> - .2 charging from a mother vessel; and/or
> - .3 charging from a platform-based facility; and/or
> - .4 a self-charging battery-hybrid propulsion system.
>
> **2.10.3** A vessel is not permitted to be charged by another vessel, except where a tender is charged by a mother vessel (see Section 24 of the Code).
>
> **2.10.4** Charging cables and associated equipment for charging of batteries used for propulsion shall either:
>
> - .1 be carried on board the vessel being charged; and/or
> - .2 be provided by the shore charging facilities, mother vessel or platform-based facility.
>
> **2.10.5** Batteries shall be charged in accordance with manufacturer’s instructions.
>
> **2.10.6** Battery charging systems shall have overcurrent and overcharge protection, and must constantly communicate with, and remain within set limits defined by the Battery Management System.
>
> ### 2.11 Shore Charging
>
> **2.11.1** A vessel which uses batteries as a source of power for propulsion and can be charged by an on-shore mains power source, shall have a sufficient number of electric charging points installed on the vessel.
>
> **2.11.2** Electric charging points shall be:
>
> *[page 264]*
>
> - .1 located at a height above deck sufficient to prevent inadvertent downflooding if the vessel is heeled;
> - .2 sealed with a watertight cap when not in use; and
> - .3 constructed of non-sparking materials.
>
> **2.11.3** A vessel with a battery-hybrid propulsion system shall not have an electric charging point located adjacent to a ventilation or exhaust vent.
>
> **2.11.4** The charging system shall be included within the high voltage interlock loop. Any break of the loop shall stop charging and isolate the charger from the battery terminals.
>
> **2.11.5** A vessel shall, at a minimum, have the following installed to monitor charging from an on-shore mains power source:
>
> - .1 voltmeter; and
> - .2 current meter.
>
> ### 2.12 Vessels with a Self-Charging Battery-Hybrid Propulsion System
>
> **2.12.1** Vessels with a self-charging battery-hybrid propulsion system shall be designed to safely charge the batteries whilst operating in a diesel mode of propulsion. This shall be demonstrated to the satisfaction of the Certifying Authority.
>
> ### 2.13 Cooling Systems
>
> **2.13.1** Batteries shall be cooled by either:
>
> - .1 passive or active ventilation of the battery box or battery room (see section 1.3.1 of this Annex); or
> - .2 direct cooling (such as liquid cooling) from a dedicated battery cooling system.
>
> **2.13.2** Battery cooling systems shall be able to maintain battery cells within their required operational temperature range, including during fault events where cell temperature spikes but remains within operational limits.
>
> **2.13.3** Auditory and visual alarms shall be activated at the control position(s) if the cooling system fails or develops a fault, including where the following are detected:
>
> - .1 high coolant temperature; or
> - .2 reduced coolant flow.
>
> *[page 265]*
>
> ## 3 Fire Safety and Appliances
>
> The purpose of this section is to provide a level of fire safety for vessels, which is designed to extinguish minor battery fires, prevent minor battery fires from becoming major fires, and in the event of a major battery fire permit enough time for the evacuation of the vessel. Where a minor battery fire has occurred, this section provides structural integrity requirements of battery boxes and battery rooms to enable the vessel to remain habitable.
>
> ### 3.1 Construction Standards for Battery Boxes and Battery Rooms
>
> **3.1.1** Batteries shall, in accordance with the battery manufacturer’s recommendations, be located within either a:
>
> - .1 battery box; or
> - .2 dedicated battery room with A0 fire integrity.
>
> **3.1.2** A risk assessment shall be carried out as per the requirements of section 2.2.1 of this Annex.
>
> **3.1.3** Any penetrations through battery box or battery room insulation shall be of an equal fire rating to the insulation it passes through.
>
> **3.1.4** If a risk of static in the battery box or battery room is identified, and cannot be suitably mitigated, the walls of the box or room shall be painted with anti-static paint.
>
> ### 3.2 Battery Fault and Fire Detection
>
> **3.2.1** Battery rooms, battery boxes or spaces containing a battery box shall be fitted with suitable detectors in relation to the:
>
> - .1 battery size;
> - .2 battery power;
> - .3 cooling system;
> - .4 fixed fire extinguishing system; and, where installed
> - .5 mechanical ventilation system.
>
> These shall include smoke, heat and flame detectors, and these shall activate auditory and visual alarms in the affected space and at the control position(s).
>
> **3.2.2** For lithium-ion batteries, where it is determined from the risk assessment in Section 2.2.1 of this Annex that accumulation of explosive gases up to the Lower Explosive Limit (LEL) is possible, gas detector(s) able to detect explosive gases likely to be produced by the battery’s specific chemistry, or type, shall be fitted in battery boxes and battery rooms. If the concentration of explosive gas in the battery box or battery room reaches 60% of the LEL the battery shall be *[p. 266]* automatically disconnected, all electrical circuits in the space shall be de-energised, and auditory and visual alarms shall be emitted in the affected space and at the control position(s).
>
> For lead-acid batteries, where it is determined from the risk assessment in Section 2.2.1 of this Annex that accumulation of explosive gases up to the LEL is possible, gas detector(s) able to detect explosive gases likely to be produced by the battery’s specific chemistry, or type, shall be fitted in battery boxes and battery rooms. If the concentration of explosive gas in the battery box or battery room reaches 60% of the LEL auditory and visual alarms shall be emitted in the affected space and at the control position(s).
>
> **3.2.3** Gas detectors in battery boxes and battery rooms shall be located where gas may accumulate and in the ventilation outlets. A gas dispersal analysis or physical smoke test may be used to identify the most suitable locations for gas detectors.
>
> **3.2.4** Toxic gas detectors in battery room(s) large enough to be entered shall have gas detectors positioned at breathing height.
>
> **3.2.5** It is the responsibility of the vessel owner/operator to ensure that crew are protected from toxic gases. The vessel owner/operator shall develop a risk assessment (see Appendix 8 – Section 3 of the Code) which informs the development of safe systems of work.
>
> ### 3.3 Battery Fires
>
> **3.3.1** Hand fire pumps and fire buckets shall not be used to extinguish battery fires.
>
> **3.3.2** Fire extinguishing medium(s) shall be able to penetrate the casing of batteries to extinguish a potential fire.
>
> ### 3.4 Fixed Fire Suppression Systems
>
> **3.4.1** All vessels shall have a fixed fire suppression system installed for battery boxes and battery rooms in accordance with the battery manufacturer’s requirements and shall be designed in consideration of the potential size and specification of the installed batteries.123
>
> **3.4.2** A fixed fire suppression system shall be of an approved type appropriate to the battery box or battery room, and shall be able to prevent heat propagation at battery pack level. For further requirements see sections 16.4.2.2 to 16.4.2.5 of the Code. The fixed fire suppression system shall be tested to the satisfaction of the Administration.
>
> **3.4.4** A powered fixed fire suppression system shall be powered by both main and emergency power. The emergency power source shall not be located in the space(s) it serves.
>
> *[page 267]*
>
> **3.4.5** A fixed fire suppression system shall meet the manufacturer’s installation and maintenance requirements and shall be serviced at minimum on an annual interval or as per manufacturer’s recommendations, whichever is more frequent.
>
> **3.4.6** Control and power, where appropriate, for a fixed fire suppression system shall be located outside of the battery box or battery room.
>
> **3.4.7** Where practicable, due to the design of the fire suppression system, visual and audio alarms shall be activated in the affected space and at the control position(s) prior to release of suppression material.
>
> **3.4.8** During a thermal runaway event active ventilation, where installed, shall continue operating if an explosive atmosphere is present.
>
> ### 3.5 Portable Fire Extinguishers
>
> **3.5.1** Portable fire extinguishers may only be used as an alternative if installation of a fixed fire suppression system would constitute a safety risk. Any portable fire extinguishers intended for use in battery boxes or battery rooms shall be suitable for such purposes, and provide an equivalent level of safety to the satisfaction of the Administration.
>
> **3.5.2** A minimum of two portable fire extinguishers with a minimum fire rating of 34B (in addition to the requirements of Section 16 of the Code) shall be readily accessible for the battery box or battery room. Vessel owners/operators shall follow the battery manufacturer’s requirements regarding the types of portable fire extinguishers permitted to be used in battery boxes and battery rooms.
>
> **3.5.3** Fire ports designed to allow discharge of hand-held extinguishers into a battery box or battery room shall be of an equivalent structural standard to the battery box or battery room. Any opening(s) shall only be used in an emergency and shall be clearly labelled.

## 12. Earthing, bonding, lightning protection, cathodic protection

**Note (editor, not Code text):** Earthing and bonding: 9.1.2 and 9.1.3 (`electrical.md`). Lightning protection: 9.6 (`electrical.md`); MIN 698 lists ISO/TR 10134: 2020 against 9.6.1 (section 19 below). Battery disconnect on "all non-earthed poles": 9.3.1.6. For police boats, "Fuses shall not be installed in an earthed conductor": Annex 3, 8.1.1 (section 18 below). The Code contains no provision on cathodic protection, sacrificial anodes, galvanic isolation or bonding of underwater metal fittings: the words "cathodic", "anode" and "galvanic" do not occur anywhere in the 349 pages, and "bond" occurs only in 9.1.2 and in an unrelated place (p. 188).

## 13. Shore supply and shore charging

**Note (editor, not Code text):** Section 9 has no clause on an AC shore-power connection (no requirement for an inlet, RCD, isolation transformer, galvanic isolator or polarity indication is stated in the Code). "Shore" appears in an electrical sense only in the definitions "Charging point" and "Shore charging" (section 11 above) and in Annex 1, 2.10 "Charging of Lithium-ion Batteries and Lead-Acid Batteries" and 2.11 "Shore Charging" (in the Annex 1 text in section 11 above), which apply to batteries used for propulsion. Standards that deal with shore supply (for example BS EN ISO 13297) are brought in only through 9.1.1 and MIN 698 (section 19 below).

## 14. Hazardous spaces and electrical equipment in explosive atmospheres

**Note (editor, not Code text):** 9.5 (Hazardous Spaces) is in `electrical.md`. 15.6.4 (hydrocarbon gas detection) is in section 9 above.

> *[page 21]*
>
> “Hazardous space” means a space or compartment where combustible or explosive gases or vapours may accumulate in dangerous concentrations, and are divided into three zones (refer to IEC 60079-10-1:2020 for details):
>
> - .1 Zone 0 – a space where an explosive atmosphere is present frequently or for long continuous periods;
> - .2 Zone 1 – a space where an explosive atmosphere is present occasionally during normal operation; or
> - .3 Zone 2 – a space where an explosive atmosphere is present rarely, and only occurs for short periods, during normal operations;

> *[page 68]*
>
> **8.10.2** Hazardous spaces21 shall be continuously ventilated. Means of ventilation shall be appropriate to the space ventilated.
>
> *Footnote 21 (p. 68):* The number and extent of Zone 0 and Zone 1 hazardous spaces on a vessel shall be kept to a minimum.

### Pipes carrying flammable liquids or gases through accommodation spaces: Ex-rated fans, gas detection (8.14, pp. 71–72)

> *[page 71]*
>
> **8.14.1** Pipes carrying flammable liquids or gases shall not pass through accommodation spaces. Where this is unavoidable it may be permitted on a case by case basis subject to approval of the Certifying Authority provided that the following are met:
>
> - .1 pipes shall be constructed of seamless steel, and shall be as short as possible; and
> - .2 pipes shall not have joints unless the following criteria is met:
>   - .1 for pipes over 25 mm outside diameter (OD) joints shall have fully welded sleeves;
>   - .2 for pipes under 25 mm OD joints shall have steel compression fittings approved for the intended service and the number of compression couplings shall be kept to a minimum;
>   - .3 pipes which may be subject to a pressure head shall have either a means of isolation from the tank(s) producing the pressure head or means of stopping supply pumps. The means of isolation or pump stops shall be easily accessible from locations both within and outside the accommodation space;
>   - .4 pumps, piping and associated equipment located below a false floor or deck are separated from the accommodation space by a vapour-proof enclosure or cofferdam. The enclosure or cofferdam shall be suitably ventilated and drained with leakage indication, fitted to the drain, capable of providing an audible alarm. Where mechanical ventilation is used Ex-rated23 fans shall be installed;
>   - .5 Hydrocarbon (HC) gas/vapour detection are fitted within the vapour-proof enclosure or cofferdam;
>   - .6 Pipes located behind linings are fitted within a vapour-proof enclosure;
>
> *[page 72]*
>
>   - .7 Pipe systems are tested at 1.5 times the working pressure or 3.5 bar whichever is the greater, subject to the satisfaction of the Certifying Authority; and
>   - .8 Pipes that pass through bulkheads, decks or deckheads these penetrations are sealed with an approved bulkhead gland and insulated in accordance with the required bulkhead division or class.
>
> **8.14.2** Existing vessels transitioning from MGN 280 or the Brown Code shall meet the requirements of 8.14.1 at the vessel’s next renewal examination or three years after the date of entry into force of the Code, whichever is later.
>
> *Footnote 23 (p. 71):* Ex is the mark for ATEX certified electrical equipment for explosive atmospheres. The ATEX directive consists of two EU directives describing what equipment and work environment is allowed in an environment with an explosive atmosphere. The ATEX 95 equipment directive 94/9/EC, Equipment and protective systems intended for use in potentially explosive atmospheres; 94/9/EC is replaced by ATEX directive 2014/34/EU from 20 April 2016.

### Dangerous goods: electrical equipment (29.6, p. 186)

> *[page 186]*
>
> ### 29.6 Electrical Equipment
>
> **29.6.1** Electrical equipment and the associated installation located in the area(s) of the vessel where dangerous goods are carried shall be either certified to an appropriate standard for the dangerous goods being carried, or shall be securely isolated during the carriage of dangerous goods.

### LPG cylinder lockers (Appendix 2A, 2.5, p. 201)

**Note (editor, not Code text):** The clause number below is an Appendix 2A number and must be cited as "Appendix 2A, 2.5".

> *[page 201]*
>
> **2.5** Any electrical equipment located in cylinder lockers shall be certified to a recognised standard for use in a potentially explosive atmosphere (See MIN 698).

## 15. Documentation and plans to be submitted or carried

**Note (editor, not Code text):** The main Code does not require electrical drawings, a wiring diagram, a single-line diagram or a load balance to be submitted or carried: the words "schematic" and "wiring" do not occur, and "drawing(s)" and "diagram" occur only for structure, stability and lifting (pp. 51–52, 56, 207–213). The record of the installation is the SWB2 report form. What the Code does require is below. Annex 1 adds submissions for battery-propelled vessels (2.2.1 risk assessment; 2.3.4 manufacturer’s instructions; 2.3.6 operating manual contents; 2.7.3–2.7.4 records and manuals; 2.9.1 BMS/PMS/EMS details) – see the Annex 1 text in section 11 above.

> *[page 28]*
>
> “SWB1” means the Small Workboat 1 form for an Application for Examination of a vessel;

> *[page 28]*
>
> “SWB2” means the Small Workboat 2 report form for a Compliance Examination and *[p. 29]* Declaration;

> *[page 34]*
>
> **3.8.2** The validity of a Certificate is dependent upon the vessel being maintained, equipped and operated in accordance with the documented arrangements contained in the SWB2. Proposals to change any of the arrangements shall therefore be agreed in writing with the Certifying Authority before a change is implemented. A copy of the written agreement detailing changes(s) shall be appended to the SWB2.

> *[page 38]*
>
> **3.13.2** Equipment on board which is additional to the minimum requirements of the Code and which is expected to be relied on in situations affecting safety or pollution prevention must be in an operational condition. If such equipment is inoperative, it shall either be repaired, removed or if removal is not practicable, clearly marked as inoperative and secured.

> *[page 38]*
>
> **3.14.1** A risk assessment appropriate to the intended operation shall be carried out by the vessel owner/operator to ensure that any circumstances, local conditions or equipment not covered by the provisions of the Code are adequately considered and that all known risks are mitigated. This shall be presented to the Certifying Authority as part of the examinations prior to issuing or renewing of the Certificate. See also section 31.
>
> **3.14.2** A new risk assessment required by 3.14.1 shall be conducted if a vessel’s certificated area category of operation changes, the vessel is converted for a change in operational use or has an additional piece of equipment fitted. The risk assessment shall include the assessment of any previously accepted equivalent arrangements to ensure that they will continue to provide an equivalent level of safety in the new circumstances.

> *[page 40]*
>
> ### 4.1 General
>
> **4.1.1** The vessel owner/operator shall:
>
> - .1 choose a Certifying Authority;
> - .2 obtain a copy of a SWB1, complete the SWB1 and return it to the Certifying Authority;
> - .3 arrange with the Certifying Authority for the vessel to be examined by an authorised person; and
> - .4 be in receipt of a Certificate for the vessel prior to entering into service.
>
> **4.1.2** The Certifying Authority:
>
> - .1 shall appoint an authorised person to examine the vessel;
> - .2 shall be satisfied that the vessel has been designed and built to the appropriate standard as detailed in section 5;
> - .3 shall accurately document the age, type and history of the vessel;
> - .4 shall be satisfied that the vessel meets all the applicable requirements of the code; and
> - .5 shall retain a copy of the SWB2 and issue the vessel owner/operator of a compliant vessel with the SWB2 and Certificate; or
> - .6 may decline the application.
>
> **4.1.3** The following certification documents shall be retained on board the vessel, or where this is not practicable, retained ashore, and shall be made available upon request:
>
> - .1 the valid Certificate; and
> - .2 an up-to-date copy of the completed SWB2, signed by the Certifying Authority.
>
> **4.1.4** Where survey, examination of repairs, replacements or modifications are undertaken, the authorised person shall record this on the SWB2.

> *[page 41]*
>
> ### 4.2 Compliance Examinations
>
> **4.2.1** A compliance examination of the vessel is conducted in two parts, in and out of the water, and shall be undertaken by an authorised person as directed by the Certifying Authority.
>
> **4.2.2** The arrangements, fittings and equipment provided on board the vessel and any equivalent provisions approved by the Administration shall be documented on the SWB2.
>
> **4.2.3** Upon satisfactory completion and documentation of the compliance examination, the required declarations, a copy of the report form SWB2, signed by the authorised person and vessel owner/operator, shall be forwarded to the Certifying Authority.
>
> ### 4.3 Issue of a Certificate under the Code
>
> **4.3.1** The Certifying Authority may issue the Certificate12 if the following requirements are met:
>
> - .1 the Certifying Authority has been provided with a copy of the signed SWB2 as per 4.2.3;
> - .2 the Certifying Authority has been provided with a copy of either the Stability Information Booklet or the required stability information; and
> - .3 the Certifying Authority has received the required fee payments as appropriate.
>
> *Footnote 12 (p. 41):* An example of the format of the Workboat and Pilot Boat Certificates can be found in Appendix 10.

**Note (editor, not Code text):** The fire control and safety plan (15.8), which must show "the location of fire detectors" and "locations and means of control of systems and openings which shall be closed down in a case of a fire", is in section 9 above.

## 16. Examination (survey) of the vessel

**Note (editor, not Code text):** Section 4 contains no list of electrical survey items; the word "electrical" does not occur in section 4. The electrical installation is examined as part of the vessel’s "machinery, fittings and equipment" under the definitions and clauses below, against what is documented on the SWB2.

> *[page 19]*
>
> “Compliance examination” means an examination of the vessel, its machinery, fittings and equipment, by an authorised person, to ascertain that the vessel’s structure, construction, fire protection, stability, machinery, fittings and equipment comply with the requirements of the Code. Part of the examination should be conducted when the vessel is out of the water. Part of the examination should be conducted when the vessel is in the water. For vessels of a design with no through hull fittings below the water line, the Certifying Authority may exercise discretion by conducting the compliance examination while the vessel is out of the water;

> *[page 16]*
>
> “Annual examination” means a general or partial examination of the vessel, its machinery, fittings and equipment, as far as can readily be seen, to ascertain that it had been maintained as required by the Code and that the arrangements, fittings and equipment provided are as documented in the SWB2. The hull, shell fittings, external steering and propulsion components of the vessel shall be examined out of the water at intervals not exceeding 3 years. The Certifying Authority may stipulate a lesser interval in consideration of hull construction material or the age or the type and service of the vessel;

> *[page 22]*
>
> “Intermediate Examination” means a general or partial examination of the vessel, its machinery, fittings and equipment, as far as can readily be seen, to ascertain that it had been maintained as required by the Code and that the arrangements, fittings and equipment provided are as documented in the SWB2;

> *[page 27]*
>
> “Renewal examination” means an equivalent examination to the compliance examination. For vessels of a design with no through hull fittings below the water line, the Certifying Authority may determine whether the renewal examination is conducted in water or out of water;

> *[page 20]*
>
> “Emergency examination” means an equivalent examination to the compliance examination to be undertaken after the vessel has been involved in an incident. The Certifying Authority may determine whether the emergency examination is conducted in water or out of water depending on the nature of the incident;

> *[page 16]*
>
> “Authorised person” means a person who by reason of relevant professional qualifications, practical experience or expertise is authorised by the Certifying Authority chosen by the owner/managing agent to carry out examinations required under section 4 of the Code;

> *[page 32]*
>
> **3.5.1** It is the responsibility of the vessel owner/operator to ensure that a vessel is properly maintained, examined, certified and manned in accordance with the Code, the arrangements as documented in the SWB2 and any conditions stated on the vessel’s Certificate.
>
> **3.5.2** It is the responsibility of the vessel owner/operator to ensure that the vessel is maintained in accordance with manufacturer’s recommendations or best engineering practice.

> *[page 42]*
>
> **4.4.1.1** The vessel owner/operator shall arrange for an annual examination of a workboat to be carried out by an authorised person, on behalf of the Certifying Authority, within 3 months either side of the anniversary date of the compliance/renewal examination, at intervals not exceeding 15 months.
>
> **4.4.1.2** The authorised person shall assess whether the arrangements, fittings and equipment provided on board are in a satisfactory condition and remain as documented in the SWB2, and that the vessel, including any buoyant collar where present, its machinery, fittings and equipment are in a sound and well-maintained condition, and where necessary serviced at the required period.
>
> **4.4.1.3** Where the authorised person is satisfied that the arrangements, fittings and equipment provided on board are in a satisfactory condition and remain as documented in the SWB2, and that the vessel, its machinery, fittings, and equipment are in a sound and well-maintained condition, a copy of the SWB2 signed by the authorised person and the vessel owner/operator shall be forwarded to the Certifying Authority.

> *[page 43]*
>
> **4.5.1.1** The vessel owner/operator shall arrange for an intermediate examination to be carried out by an authorised person from the chosen Certifying Authority at least once during the life of the Certificate, in order that the interval between successive out of water examinations by an authorised person does not exceed three years.
>
> **4.5.1.2** An intermediate examination of the vessel shall be conducted in two parts; in the water and out of the water.

> *[page 44]*
>
> **4.6.1** The vessel owner/operator shall arrange for a renewal examination to be carried out by an authorised person from the chosen Certifying Authority prior to the expiration of the existing Certificate.
>
> **4.6.2** During the renewal examination the vessel shall be examined out of the water.
>
> **4.6.3** The renewal examination of a Remotely Operated Unmanned Vessel shall include:
>
> - .1 examination out of the water; and
> - .2 an in-water practical demonstration of the vessel’s manoeuvrability, equipment, and communication systems.
>
> **4.6.4** Upon satisfactory completion and verification that the arrangements, fittings and equipment documented in the SWB2 remains in compliance with the Code, and that the vessel and its machinery are in a sound and well-maintained condition, a copy of the report form SWB2, signed by the authorised person and vessel owner/operator, shall be forwarded to the Certifying Authority who shall renew the vessel’s Certificate.

> *[page 44]*
>
> ### 4.7 Emergency Examinations
>
> **4.7.1** Where a vessel owner/operator becomes aware that an unintentional incident affecting the safety of that vessel has taken place, they shall report this to the Certifying Authority at the first opportunity and in any event before the vessel undertakes any further voyage.
>
> **4.7.2** Where a report has been made under 4.7.1 a Certifying Authority shall:
>
> - .1 at the first opportunity, decide whether the vessel shall be subjected to an emergency examination; and
> - .2 communicate that decision to the person making the report referred to in 4.7.1.
>
> *[page 45]*
>
> **4.7.3** If the incident is not of a type included in 4.7.4, the vessel owner/operator may report it to the Certifying Authority for advice on any remedial action that needs to be taken.
>
> **4.7.4** For the purposes of this section, an “incident” includes:
>
> - .1 any collision;
> - .2 any grounding except those that occur as part of the vessel’s intended operations, within the vessel’s design parameters, and which are unlikely to cause damage;
> - .3 any fire;
> - .4 any event involving:
>   - .1 the hull;
>   - .2 the keel and keel attachments;
>   - .3 the rudder;
>   - .4 any other fitting that is below the waterline;
>   - .5 the propulsion system;
>   - .6 the steerage equipment;
>   - .7 the machinery; or
>   - .8 any critical equipment.

### Radio survey (17.10, p. 139)

> *[page 139]*
>
> **17.10.1** Where a vessel is fitted with GMDSS radio equipment, the vessel owner/operator shall undertake a survey of the radio installation every 5 years. The survey shall be undertaken by an organisation authorised by the Administration to perform a survey of code vessel radio equipment. A Statement of Compliance may be issued by the authorised organisation upon successful completion of the radio survey.

### Replacement of propulsion batteries treated as a new installation

**Note (editor, not Code text):** Annex 1, 2.5.3 (in section 11 above): replacement with a non-equivalent battery type "must be treated as a new installation, and a survey shall be carried out to the satisfaction of the Certifying Authority".

## 17. Annex 2 (Remotely Operated Unmanned Vessels) – electrical extracts

**Note (editor, not Code text):** Annex 2 applies only to Remotely Operated Unmanned Vessels (ROUVs), in addition to the main Code (clause 1.8). Clause numbers below are Annex 2 numbers and must be cited as "Annex 2, n.n.n". Only clauses bearing on electrical design are extracted; the Annex runs from p. 268 to p. 295.

> *[page 274]*
>
> **3.1.1** A Remotely Operated Unmanned Vessel is not required to comply with Section 11.1.5 of the Code.
>
> All bilge pumps on a Remotely Operated Unmanned Vessel shall be power driven and automatic starting, and all alarms shall be audibly and visually displayed and audible at the control position(s).

> *[page 275]*
>
> **3.3.9** Emergency power and back-up critical equipment shall be located separately from main systems, located above the damage waterline and shall be protected from fire.
>
> **3.3.10** Cameras and sensors shall be installed within engine, machinery and battery spaces to provide adequate situational awareness during emergency situations such as a fire, except where the installation of cameras and sensors is impracticable due to the size of the vessel. Outputs from cameras and sensors shall be displayed at the control position(s).

> *[page 275]*
>
> ### 3.4 Alarms and Alerts
>
> **3.4.1** All navigational and engineering alerts shall be visually displayed and audible at the control position(s) in a timely manner and shall be classed appropriately as:
>
> - .1 emergency alarms;
> - .2 alarms;
> - .3 warnings; or
>
> *[page 276]*
>
> - .4 cautions126 (see MIN 698).
>
> **3.4.2** Sufficient alerts, monitoring, diagnostic tools and controls shall be available in the Remote Operation Centre to aid identification and resolution of engineering faults, failures or unexpected events.
>
> **3.4.3** Alarms and warnings for anchoring or dynamic positioning systems shall be audibly and visually displayed and audible at the control position(s).
>
> *Footnote 126 (p. 276):* MSC.302(87) Adoption of performance standards for bridge alert management.

> *[page 279]*
>
> **5.1.1** A Remotely Operated Unmanned Vessel shall be fitted with means of determining the vessel’s heading and correcting headings and bearings to true; and this shall be displayed at the control position(s) at all times.
>
> **5.1.2** A back-up power supply to the equipment in Section 5.1.1 of this Annex shall be available in the event of failure of the main electrical power supply.

> *[page 280]*
>
> ### 5.4 Signalling and Searchlight
>
> **5.4.1** A Remotely Operated Unmanned Vessel shall be equipped with a remotely operable waterproof electric lamp suitable for signalling which can be operated from the Remote Operation Centre.

> *[page 280]*
>
> **5.4.3** A Remotely Operated Unmanned Vessel operating in Area Category of Operation 0, 1, 2, 3, or 5 shall be equipped with a searchlight which can be operated from the Remote Operation Centre. The searchlight may be the lamp required in Section 5.4.1.

> *[page 286]*
>
> **7.3.2** A Remote Operation Centre shall have an emergency source of power which, at a minimum, is able to power all critical equipment or put the vessel into a safe state (see Section 2.3.1 of this Annex).

> *[page 286]*
>
> **7.4.1** Remote Operator Centre workstations shall be set-up so that the remote operator at all times:
>
> - .1 has a sufficient size of screens to display critical information at all times (e.g. alarm, camera and sensor outputs);
>
> *[page 287]*
>
> - .2 is able to view or hear, as appropriate, all critical alarm, camera and sensor outputs from a single seated position;
> - .3 is able to operate navigation lights, sound appliances and day signals (see Section 18 of the Code);
> - .4 has a minimum 225° front view with a pan-tilt-zoom function, from the perspective of the Remotely Operated Unmanned Vessel;
> - .5 is able to monitor a 360° total field of view with a pan-tilt-zoom function;
> - .6 is able to monitor critical equipment;
> - .7 is able to detect degradation in sensor performance and overall situational awareness;
> - .8 is able to intervene to manage the safe control of the vessel (except during loss of connection between the Remote Operation Centre and Remotely Operated Unmanned Vessel); and
> - .9 is alerted when data has not been refreshed within an acceptable timeframe.

> *[page 291]*
>
> **7.8.2** Critical equipment shall have primary and emergency power supplies. Emergency power supplies (e.g. generators or battery systems) shall have a regular testing and maintenance programme in place.

> *[page 292]*
>
> ### 7.9 Emergency Systems
>
> **7.9.1** The Remotely Operated Unmanned Vessel shall have a system installed which ensures that the vessel enters a safe state following loss of contact with the Remote Operation Centre. The system shall be connected to a primary and secondary power source and can be overridden once the emergency or problem has been resolved.
>
> **7.9.2** A Remote Operation Centre workstation shall have means to enable the Remote Operator to rapidly shut off, and re-initialise, fuel or power to the Remotely Operated Unmanned Vessel’s engine(s) and shall:
>
> - .1 be designed and located to prevent accidental or inadvertent operation;
> - .2 be designed and accessible for rapid use in an emergency; and
> - .3 have means to indicate to the Remote Operator when the shut-off has been activated.

> *[page 294]*
>
> ### 8.5 Critical Equipment
>
> **8.5.1** Propulsion and steering systems shall be designed to control and maintain minimum safe speed and direction in all anticipated conditions.
>
> **8.5.2** A minimum of three hours of back-up power shall be provided for critical systems. Back-up power supplies may also be provided for propulsion and steering systems.

> *[page 295]*
>
> **8.6.2** Programmable Electronic Systems (PES) shall be designed to operate safely in all anticipated conditions and reasonably foreseeable misuse situations.
>
> **8.6.3** In the event of a failure the affected PES shall enter, or remain in, a safe state. Auditory and visual alarms shall be activated in the affected space and at the control position(s).
>
> **8.6.4** Vessel equipment shall not interfere with the protective functions of PES during normal operations or emergency situations.

> *[page 138]*
>
> **17.7.1** A vessel owner/operator shall ensure that the radio equipment is tested and operating effectively prior to departure. Equipment shall be maintained regularly according to the manufacturer’s instructions. Additionally, for Remotely Operated Unmanned Vessels testing shall be carried out following any power or communications outage either on the Remotely Operated Unmanned Vessel or at the Remote Operation Centre.

> *[page 80]*
>
> **11.3.4** All Remotely Operated Unmanned Vessels shall have a visual alarm indication replicated at the control position(s) for all bilge alarms fitted.

## 18. Annex 3 (The Safety of Police Boats) – electrical extracts

**Note (editor, not Code text):** Annex 3 applies only to Police Boats, in addition to the main Code (clause 1.6). Clause numbers below are Annex 3 numbers and must be cited as "Annex 3, n.n.n". It is included because its section 8 is the only place in the document that states circuit-protection rules (fusing, overload and short-circuit protection). Those rules are not requirements for workboats that are not police boats.

> *[page 296]*
>
> This Annex provides requirements to be complied with for the safe operation of Police Boats. Vessels intending to operate as a Police Boat must comply with both this Annex and the applicable requirements of the main body of the Code.

### Annex 3, section 8 – Electrical Arrangements (complete, p. 308)

> *[page 308]*
>
> ## 8 Electrical Arrangements
>
> ### 8.1 Systems
>
> **8.1.1** Fuses shall not be installed in an earthed conductor.
>
> **8.1.2** Where a single outboard engine is fitted with in-line fuses, procedures shall be established to enable the engine to be started in the event of a damaged fuse.
>
> **8.1.3** All circuits, except the main supply from the battery to the starter motor and electrically driven steering motors, shall be provided with electrical protection against overload and short-circuit. The rating of over-current protection devices shall not exceed the rated current capacity of the conductor being protected. Short-circuit protection shall be suitable for the total rated current of the consumers in the protected circuit.
>
> **8.1.4** Steering circuits, the loss of which would lead to steering failure, shall have an overload alarm in lieu of overload protection, except in the case of auto-pilot motors. All circuits shall be protected against short-circuit events.
>
> ### 8.2 Batteries as a Source of Power for Propulsion
>
> **8.2.1** A Police Boat with a battery-hybrid or battery-electric propulsion system shall refer to the requirements of Annex 1 of the Code.
>
> ### 8.3 Cables
>
> **8.3.1** Cables which are not provided with electrical protection shall be kept as short as possible and shall be “short-circuit proofed” (e.g. single core with an additional insulated sleeve over the insulation of each core).

### Annex 3, section 13 – compass light, searchlight, navigation-light supply (p. 318)

> *[page 318]*
>
> **13.1.1** A Police Boat operating outside the hours of daylight shall have a compass light fitted.

> *[page 318]*
>
> ### 13.5 Searchlight and Navigational Lights
>
> **13.5.1** A Police Boat operating outside the hours of daylight shall be provided with an efficient fixed or portable searchlight suitable for use in man overboard search and recovery operations.
>
> **13.5.2** A Police Boat shall have either:
>
> - .1 emergency power supplies readily available to supply navigation lights and navigation equipment for a minimum of 3 hours (see Section 9.7.3.1 of the Code);
> - .2 two independent battery installations, each readily available to supply navigation lights and navigational equipment; or
> - .3 individual battery powered navigational lights and hand-held battery powered GPS units.

### Annex 3, section 19 – engines and starting (p. 331)

> *[page 331]*
>
> 19 Police Boats that are not Rigid Inflatable Boats, Open Boats or Boats with a Buoyant Collar and Operate on Inland Waters and Area Category of Operation 2, 3 or 5

> *[page 331]*
>
> ### 19.2 Engines
>
> **19.2.1** A Police Boat that operates on inland waterways and in area category of operation 5 or 6 may be fitted with a single diesel or petrol engine with mechanical, electrical or hand starting facilities.
>
> **19.2.2** A Police Boat that operates in area category of operation 2 or 3 shall be fitted with twin diesel or petrol engines each with mechanical, electrical or hand starting facilities.
>
> **19.2.3** Where electrical starting facilities are provided, each engine shall have its own independent battery with change-over switches to allow either engine to be started by either battery. Charging facilities shall be available for all batteries.

### Annex 3, sections 20 and 21 – police RIBs, open boats and boats with a buoyant collar (pp. 332–334)

> *[page 332]*
>
> 20 Police Boats that are Rigid Inflatable Boats, Open Boats or Boats with a Buoyant Collar which Operate on Inland Waters and Area Category of Operation 3 or 5
>
> ### 20.1 General
>
> **20.1.1** A rigid inflatable boat, open boat or boat with a buoyant collar operating in area category of operation 3 or 5 shall meet the requirements of Section 20 of this Annex.
>
> **20.1.2** A rigid inflatable boat, open boat or boat with a buoyant collar operating in area category of operation 3 or 5 is not required to meet the permanent sheltered accommodation requirements of Section 20.1.1 of this Annex. Rigid inflatable boats, open boats or boats with a buoyant collar without a permanent enclosure shall be permitted to operate without seasonal restrictions.
>
> **20.1.3** Where a rigid inflatable boat, open boat or boat with a buoyant collar intends to remain in area category of operation 3 or 5 but operate outside of the hours of daylight at sea it shall:
>
> - .1 have twin engines installed with totally independent systems;
> - .2 require all persons on board to wear a Personal Locator Beacon (PLB) equipped with GPS and a light, lifejacket and clothing meeting the requirements of Section 22.2.6 of the Code;
> - .3 only operate in favourable weather; and
> - .4 be in regular radio contact with either an officer of HM Coastguard in a MRCC, or a police representative.
>
> ### 20.2 Engines
>
> **20.2.1** All Police Boats shall be fitted with a main and an auxiliary means of propulsion each with mechanical, electrical or hand starting facilities, as appropriate, which may be in the form of a:
>
> - .1 twin engine arrangement;
> - .2 single main engine, supplemented by an auxiliary engine of sufficient power for the intended purpose; or
> - .3 single engine supplemented by oars or paddles.

> *[page 333]*
>
> **20.5.1** Each Police Boat shall be provided with a waterproof torch.

> *[page 334]*
>
> 21 Police Boats that are Rigid Inflatable Boats, Open Boats or Boats with a Buoyant Collar which Operate in Area Category of Operation 2
>
> ### 21.1 General
>
> **21.1.1** Rigid inflatable boats, open boats and boats with a buoyant collar may operate in area category of operation 2 both in and outside the hours of daylight.

**Note (editor, not Code text):** 21.1.2 (p. 334) lists ten conditions for operation in area category 2; the one bearing on electrical design is quoted below in the raw form of its line.

```text
.5     have twin engines installed with totally independent systems;
```

### Annex 3, section 22 – Police Personal Watercraft (p. 336)

> *[page 336]*
>
> **22.3.6** All switches, accessories and harnesses must be sealed and fused.
>
> **22.3.7** A Police Personal Watercraft shall have a battery charging system.
>
> **22.3.8** The ignition system shall be a Capacitor Discharge Ignition (CDI) unit with the resistor caps and to resist radio frequency interference (RFI).

> *[page 336]*
>
> **22.5.1** Spaces below the weatherdeck where water may collect, and which are not served by drainage arrangements, shall be provided with a vacuum or electric type bilge system which shall discharge overboard above the waterline.

## 19. Standards cited for electrical work, with the citing clause

### 19.1 Standards named in the text of the Code itself

**Note (editor, not Code text):** Only the following standards relevant to electrical work are named in the Code text. Each citing clause is quoted in this file or in `electrical.md`.

| Standard as written in the Code | Citing clause | Page | Where quoted |
|---|---|---|---|
| IEC 61440 (double insulation, Class II) – as printed; see note in `electrical.md` | 9.1.3.3 | 73 | `electrical.md` |
| IEC 60079-10-1:2020 (zones of hazardous spaces) | Definition of "Hazardous space" | 21 | section 14 |
| IEC 61508-4:2010 | Definitions of "Programmable Electronic System" and "Software" | 26, 28 | section 11 (PES) |
| EN 54 (fire detectors) | 15.6.2.1 | 125 | section 9 |
| "standard(s) as listed in MIN 698" | 9.1.1 | 73 | `electrical.md` |
| "a standard for prevention of ignition of a flammable atmosphere" (unnamed) | 9.5.1 | 75 | `electrical.md` |
| "national and recognised Classification Society standards appropriate for battery installations" (unnamed) | 9.3.2.4 | 74 | `electrical.md` |
| "a standard relating to electrical equipment in hazardous areas. (See MIN 698)" | 15.6.4.1 | 126 | section 9 |
| "a recognised standard for use in a potentially explosive atmosphere (See MIN 698)" | Appendix 2A, 2.5 | 201 | section 14 |
| "an appropriate standard for the dangerous goods being carried" (unnamed) | 29.6.1 | 186 | section 14 |
| "a standard recognised in MIN 698" (batteries; fuses, cables and circuit breakers) | Annex 1, 2.2.2, 2.2.3, 2.3.3 | 256 | section 11 |
| "Ex-rated and IIC atmosphere certified" | Annex 1, 2.6.3 | 259 | section 11 |
| IP44 minimum ingress protection | Annex 1, 2.3.5 | 256 | section 11 |
| MGN 550, as amended (lithium-ion batteries) | Annex 1 preamble; Annex 1, 2.5.4 | 252, 259 | section 11; `lithium.md` |
| MGN 319 (M+F) (electronic chart systems) | 19.3.4 | 144 | section 10 |
| UK Recognised Organisation standards | 8.4.2, 8.7.2 | 66, 67 | section 4 (8.4.2) |

> *[page 28]*
>
> “Standard” means those recognised standards such as BS (British Standard), EN (European Standard accepted by the European Committee for Standardization, CEN), IEC (International Electrotechnical Commission) and ISO (International Organization for Standardization) and includes any standards which amend or replace them or are an equivalent standard;

**Note (editor, not Code text):** The definition of "High voltage" (p. 21) and the footnotes to 31.3.2 (p. 197, IEC 61162-420 and IEC 63154, cyber security) also name IEC documents; 31.3 is not extracted in this file.

### 19.2 MIN 698 Amendment 2 – entries for the electrical clauses (as extracted)

**Note (editor, not Code text):** MIN 698 is the Marine Information Note to which 9.1.1 and the other "(See MIN 698)" references point. The version retrieved is Amendment 2, published 10 June 2026; its first page states "This MIN expires 31 December 2026" and "This M Notice is not exhaustive and shall be viewed as guidance only". In each block the left-hand number is the clause of the Code (or of the named Annex/Appendix) and the right-hand text is the standard MIN 698 lists against it. Blocks are raw extractor output.

*Source: MIN 698 Amendment 2, pp. 1–2 (status and summary)*

```text
This notice should be read with The Workboat Code Edition 3.

This MIN expires 31 December 2026.

Summary
This Marine Information Notice is intended to supplement The Workboat Code Edition 3 by
providing a summary of standards referenced therein and guidelines considered as best
practice for small workboats and pilot boats certified under this edition of the Code.

This M Notice is not exhaustive and shall be viewed as guidance only.

1.       Introduction
1.1      In 2023, the Maritime and Coastguard Agency published “The Safety of Small
         Workboats and Pilot Boats – A Code of Practice Edition 3”.

1.2      The Workboat Code Edition 3 came into force on 13 December 2023, and it replaces:

      a. The Safety of Small Workboats and Pilot Boats – A Code of Practice Edition 1 (the
         “Brown Code”);
      b. MGN 280 Small Vessels in Commercial Use for Sport or Pleasure, Workboats and
         Pilot Boats – Alternative Construction Standards, in so far as it applies to small
         workboats and pilot boats; and,

      c. The Workboat Code Edition 2, as amended.
2.       Summary
      a. The following is a summary of current standards and guidelines applicable to vessels
         certified under the Workboat Code Edition 3. All standards and guidelines listed are
         at the point of publication of this M Notice the most up to date version. Where a
         standard or guideline is no longer in date but is still referenced within the Code, it is
         the responsibility of the vessel owner/operator to use the latest edition.

      b. Equivalent standards may be considered on a case-by-case basis subject to the
         approval of the Administration.

2.2      Numbering refers to applicable section reference(s) within the Code.
```

*Source: MIN 698 Amendment 2, p. 2 (Section 2 – Definitions)*

```text
Section 2 ─ Definitions

“Certifying Authority”     MIN 538 (M) Amendment 8 Codes of Practice - Authorisation of
                           certifying authorities

                           List of Certifying Authorities

“High voltage”             IEC 60038:2009 IEC Standard Voltages

“Load line length”         MGN 645 (M) Amendment 1 Load line length – policy clarification:
                           hull form cut-outs, extensions and steps

“Programmable              BS EN 61508-4:2010 Functional safety of
Electronic Systems”        electrical/electronic/programmable electronic safety related
                           systems. Part 4: Definitions and abbreviations

“Software”                 BS EN 61508-4:2010 Functional safety of
                           electrical/electronic/programmable electronic safety related
                           systems. Part 4: Definitions and abbreviations
```

*Source: MIN 698 Amendment 2, pp. 6–7 (Section 9 – Electrical Installations)*

```text
Section 9 ─ Electrical Installations

9.1.1                  British Marine Electrics and Electronics Association Code of
                       Practice (6th Edition)

                       BS 8450: 2006 Code of Practice for Installation of Electrical and
                       Electronic Equipment in Ships

                       BS 8450: 2025 Installation of Electrical and Electronic Equipment in
                       Ships. Code of Practice

                       BS 6883:1999 Elastomer Insulated Cables for Fixed Wiring in
                       Ships and on Mobile and Fixed Offshore Units – Requirements
                       and Test Methods

                       BS EN 60092-507: 2015 Electrical Installations in Ships ─ Small
                       vessels

                       BS EN 60332-1-3: 2004+A1: 2015 Tests on electric and optical
                       fibre cables under fire conditions – Test for vertical flame
                       propagation for a single insulated wire or cable. Procedure for
                       determination of flaming droplets/particles

                       BS EN 60332-1-2: 2004+A12: 2020 Tests on electric and optical
                       fibre cables under fire conditions – Test for vertical flame
                       propagation for a single insulated wire or cable. Procedure for 1
                       kW pre-mixed flame

                       BS EN IEC 60332-3-10: 2018+ A11: 2020 Tests on electric and
                       optical fibre cables under fire conditions – Test for vertical flame
                       spread of vertically-mounted bunched wires or cables. Apparatus

                       BS EN 61140: 2016 Protection against electric shock. Common
                       aspects for installation and equipment

                       BS EN ISO 13297: 2018 Small Craft ─ Electrical systems ─
                       Alternating and direct current installations

                       BS EN ISO 13297:2021 + A11:2023 Small Craft ─ Electrical
                       systems ─ Alternating and direct current installations

                       BS EN ISO 8846: 2017 Small Craft ─ Electrical devices.
                       Protection against ignition of surrounding flammable gases

                       BS EN ISO 8846: 2026 Small Craft ─ Electrical devices.
                       Protection against ignition of surrounding flammable gases
                         BS EN 60079-26: 2015 Explosive atmospheres ─ Equipment with
                         equipment protection level (EPL) Ga

                         BS EN IEC 60079-26:2024 Explosive atmospheres – Equipment
                         with separation Elements or combined levels of protection

9.6.1                    ISO/TR 10134: 2020 Small Craft ─ Electrical devices –
                         Established practices for the design, construction and installation
                         of lightning-protection systems
```

*Source: MIN 698 Amendment 2, p. 9 (Section 15 – entries for 15.6)*

```text
15.6.2.1   BS EN 14604:2005 Smoke alarm devices

           BS EN 54-7:2018 Fire Detection and fire alarms systems – Smoke
           detectors. Point smoke detectors that operate using scattered light,
           transmitted light or ionization

           BS EN 54-5:2017+A1:2018 Fire detection and fire alarm systems –
           Heat detectors. Point heat detectors

           BS EN 54-10:2002 Fire detection and fire alarm systems – Flame
           detectors. Point detectors

15.6.3.1   BS EN 50291-1: 2018 Gas detectors. Electrical apparatus for the
           detection of carbon monoxide in domestic premises – Test
           methods and performance requirements

           BS EN 50291-2: 2019 Electrical apparatus for the detection of
           carbon monoxide in domestic premises - Electrical apparatus for
           continuous operation in a fixed installation in recreational vehicles
           and similar premises including recreational craft. Additional test
           methods and performance requirements

15.6.4.1   MSN 1874 (M+F) Amendment 11 Marine Equipment - UK
           conformity assessment procedures for marine equipment, other
           approval and standards

           MSC.1/Circ.1370 Guidelines for the design, construction and
           testing of fixed hydrocarbon gas detection systems
```

*Source: MIN 698 Amendment 2, pp. 10–13 (Section 17 – Radiocommunications Equipment; Section 19 – Navigation)*

```text
Section 17 ─ Radiocommunications Equipment

Table 17.2.1              R&TTE, Radio Equipment Directive (RED) or Radio Equipment
                          Regulations (RER) Declaration of conformity to include:
A recognised mobile
satellite service for Ship Earth Station –
distress alerting and
Enhanced Group Calls      • IEC 61097-4;
                          • ETS 300 460 or;
                          • EN 301 441
                          • EN 301 843-1
                          • EN 301 843-6

                          EGC Receiver –

                                 • IEC 61097-4 or;
                                 • ETS 300 460
                                 • EN 301 843-1
                                 • EN 301 843-6

                          MED/MER approved:

                                 • IEC 60945 or EN 60945 and:
                                 • Ship Earth Station- A.1/5.13
                                 • EGC Receiver - A.1/5.4.
                                 • Ship Earth Station for use in the GMDSS – A.1/5.22

Table 17.2.1              R&TTE, Radio Equipment Directive (RED) or Radio Equipment
                          Regulations (RER) Declaration of conformity to include:
MF radio installation
with DSC or MF/HF            •     Transceiver unit - EN 300 373-3 + EN 300 338-4 (class
radio installation with            E) or EN 303 402;
DSC                          •     Watchkeeping receiver- EN 301 033.
                             •     EN 301 843-1
                             •     EN 301 843-5
                          MED/MER approved:

                             •   IEC 60945 or EN 60945 and:
                             •   Transceiver unit - A.1/5.10 for MF or A.1/5.14 for MF/HF
                             •   Watchkeeping receiver - A.1/5.11 for MF or A.1/5.15 for
                                 MF/HF.

Table 17.2.1              R&TTE, Radio Equipment Directive (RED) or Radio Equipment
                          Regulations (RER) Declaration of conformity to include:
NAVTEX receiver
                             •   EN 300 065 or
                             •   IEC 61097-6

                          MED/MER approved:
                            • IEC 60945 or EN 60945 and:
                            • NAVTEX Receiver - A.1/5.3

Table 17.2.1 Note D       MIN 636 (M+F) Amendment 3 Iridium GMDSS recognised mobile
                          satellite service

Table 17.2.1              MGN 324 (M+F) Amendment 2 Navigation - Watchkeeping Safety
                          - Use of VHF Radio and AIS
Fixed Very High
Frequency (VHF)           R&TTE, Radio Equipment Directive (RED) or Radio Equipment
Radio installation with   Regulations (RER) Declaration of conformity to include:
Digital Select Calling
(DSC) and VHF                •   EN 301 025;
Channel 70 DSC               •   EN 301 843-1;
watch installation           •   EN 301 843-2.

                          MED/MER approved:

                             •   IEC 60945 or EN 60945 and:
                             •   VHF DSC Transceiver - A.1/5.1;
                             •   VHF DSC Watchkeeping receiver - A.1/5.2.

Table 17.2.1              MGN 324 (M+F) Amendment 2 Navigation - Watchkeeping Safety
                          - Use of VHF Radio and AIS
Portable VHF DSC
Radio (see 17.4)          R&TTE, Radio Equipment Directive (RED) or Radio Equipment
                          Regulations (RER) Declaration of conformity to include:

                             •   EN 302 885;
                             •   EN 301 843-1;
                             •   EN 301 843-2.

                          Survival craft two-way VHF radiotelephone

                          R&TTE, Radio Equipment Directive (RED) or Radio Equipment
                          Regulations (RER) Declaration of Conformity to include:
                          •   EN 300 225
                          •   EN 301 843-1;
                          •   EN 301 843-2.

                   MED/MER approved:

                       • IEC 60945 or EN 60945 and:
                  Portable survival craft two way VHF radiotelephone Apparatus -
                  A.1/5.17.
                   MGN 665 (M+F) Amendment 1 Registration of Emergency
17.5.4             Position Indicating Radio Beacons (EPIRBs) and 406 MHz
                   PLBs used in the maritime environment
EPIRB
                   R&TTE, Radio Equipment Directive (RED) or Radio
                   Equipment Regulations (RER) Declaration of Conformity to
                   include:

                      •       IEC 61097-2;
                      •       IEC 60945 or EN 60945

                   MED/MER approved:

                      •       IEC 60945 or EN 60945 and:
                      •       406 MHz EPIRB (COSPAS-SARSAT) - A.1/5.6

17.6.1             MGN 665 (M) Amendment 1 Registration of Emergency Position
                   Indicating Radio Beacons (EPIRBs) and 406 MHz PLBs used in
PLB                the maritime environment

                   R&TTE, Radio Equipment Directive (RED) or Radio
                   Equipment Regulations (RER) Declaration of Conformity to
                   include:

                      •       EN 302 152
                      •       EN 301 843-1

17.8.1.2           MGN 375 (M+F) Amendment 1 Navigation: maritime safety
                   information (MSI)
Maritime Safety
Information
Section 19 – Navigation

19.6.1                BS ISO 8729-1: 2010 Ships and marine technology – Marine radar
                      reflectors – Part 1: Passive Type

                      BS ISO 8729-2: 2009 Ships and marine technology – Marine radar
                      reflectors – Part 2: Active Type

                      MGN 349 (M+F) Amendment 1 Carriage and use of radar
                      reflectors on small vessels

                      BS EN 62252: 2004 Maritime navigation and radiocommunication
19.7.1.3              equipment and systems. Radar for craft not in compliance with
                      IMO SOLAS Chapter V. Performance requirements, methods of
                      test and required test results

                      SIST EN 302 248 Navigation radar for use on non-SOLAS vessels
                      – Harmonised Standard covering the essential requirements of
                      article 3.2 of the Directive 2014/53/EU

                      Radio and Telecommunications Terminal Equipment Directive
                      (2014/53/EC)

19.7.1.4              MGN 465 (M+F) Navigation: automatic identification systems
                      (AIS) annual testing

                      COMSAR/Circ.32 Harmonization of GMDSS requirements for radio
                      installations on board SOLAS ships
```

*Source: MIN 698 Amendment 2, p. 19 (Appendix 2A)*

```text
Appendix 2A ─ Liquid Petroleum Gas Installation for Domestic Marine Use

2.5                  BS EN IEC 60079-14: 2019 Explosive atmospheres – Part 14.
                     Electrical installations design, selection and erection.
```

*Source: MIN 698 Amendment 2, pp. 19–21 (Annex 1 – Alternative Fuels and Propulsion Systems)*

```text
Annex 1 Alternative Fuels and propulsion Systems

1.1.2                BS EN ISO 23625:2025 Small craft. Lithium-ion batteries
1.2.3   BS EN ISO 12217-1: 2015 Small craft – Stability and buoyancy
        assessment and categorization – Part 1: Non-sailing boats of hull
        length greater than or equal to 6 m (6.1.2)

        BS EN ISO 12217-1: 2025 Small craft – Stability and buoyancy
        assessment and categorization – Part 1: Non-sailing boats of hull
        length greater than or equal to 6 m (6.1.2)

2.1.1   BS EN ISO 16315:2016 Small craft. Electric propulsion system

2.2.2   BS EN 62619: 2017 Secondary cells and batteries containing
        alkaline or other non-acid electrolytes. Safety requirements for
        secondary lithium cells and batteries, for use in industrial
        applications

        BS EN IEC 62619:2022 Secondary cells and batteries containing
        alkaline or other non-acid electrolytes. Safety requirements for
        secondary lithium cells and batteries, for use in industrial
        applications

        BS EN 62620: 2015 Secondary cells and batteries containing
        alkaline or other non-acid electrolytes. Secondary lithium cells and
        batteries for use in industrial applications

        BS EN 62620:2015 + A1:2023 Secondary cells and batteries
        containing alkaline or other non-acid electrolytes. Secondary lithium
        cells and batteries for use in industrial applications

2.2.3   BS EN 62619: 2017 Secondary cells and batteries containing
        alkaline or other non-acid electrolytes. Safety requirements for
        secondary lithium cells and batteries, for use in industrial
        applications

        BS EN IEC 62619:2022 Secondary cells and batteries containing
        alkaline or other non-acid electrolytes. Safety requirements for
        secondary lithium cells and batteries, for use in industrial
        applications

        BS EN 62620: 2015 Secondary cells and batteries containing
        alkaline or other non-acid electrolytes. Secondary lithium cells and
        batteries for use in industrial applications

        BS EN 62620:2015 + A1:2023 Secondary cells and batteries
        containing alkaline or other non-acid electrolytes. Secondary lithium
        cells and batteries for use in industrial applications

2.3.3   BS EN ISO 16315: 2016 Small craft – Electric propulsion system

        BS 8450: 2006 Code of Practice for Installation of Electrical and
        Electronic Equipment in Ships
        BS 8450:2025 Installation of electrical and electronic equipment in
        ships. Code of practice

        BS EN 60092-507: 2015 Electrical installations in ships – Part 507
        – Small vessels

2.3.5   BS EN ISO 23625:2025 Small Craft: Lithium-ion batteries

2.3.6   BS EN ISO 23625:2025 Small Craft: Lithium-ion batteries

2.3.7   BS EN ISO 16315:2016 Small craft. Electric propulsion system

2.4.3   BS EN ISO 13297:2021+A11:2023 Small craft. Electrical systems.
        Alternating and direct current installations

2.4.4   BS EN ISO 13297:2021+A11:2023 Small craft. Electrical systems.
        Alternating and direct current installations

2.4.5   BS EN ISO 16315:2016 Small craft. Electric propulsion system

2.4.7   BS EN ISO 23625:2025 Small Craft: Lithium-ion batteries

2.6.3   BS EN IEC 60079-14: 2019 Explosive atmospheres – Part
        14. Electrical installations design, selection and erection

2.6.9   BS EN ISO 23625:2025 Small Craft: Lithium -ion batteries

2.8.1   BS EN ISO 23625:2025 Small Craft: Lithium -ion batteries

2.9.1   BS EN ISO 23625:2025 Small Craft: Lithium -ion batteries

2.9.2   BS EN ISO 23625:2025 Small Craft: Lithium -ion batteries

2.9.3   BS EN ISO 23625:2025 Small Craft: Lithium -ion batteries

2.9.9   BS EN ISO 23625:2025 Small craft. Lithium -ion batteries
```

### 19.3 Standards asked about that are not cited

**Note (editor, not Code text):** ISO 10133 (small craft, extra-low-voltage d.c. installations) and BS 7671 (IET Wiring Regulations) are not cited anywhere in the Workboat Code Edition 3 PDF or in MIN 698 Amendment 2 (text search for "10133" and "7671": no occurrences in either). ISO 13297 is cited only through MIN 698 (as BS EN ISO 13297: 2018 and BS EN ISO 13297:2021 + A11:2023, against 9.1.1 and Annex 1, 2.4.3–2.4.4). IEC 60092 is cited only through MIN 698, as BS EN 60092-507: 2015 "Electrical Installations in Ships – Small vessels" (against 9.1.1 and Annex 1, 2.3.3), and in a footnote of MGN 550 (see `lithium.md`).

## 20. Things looked for and not found

**Note (editor, not Code text):** Whole-document text searches of the Code PDF were made for the topics requested. No provision was found for: cathodic protection, anodes or galvanic isolation; an AC shore-power connection; navigation-light failure indication; the power supply of fire detectors, of bilge alarms or of the general alarm; a "reserve source of energy" for radio under that name; submission of electrical drawings or schematics; cable sizing, voltage drop or conductor current-carrying capacity; and (outside Annex 3, section 8) overcurrent protection of circuits. For these the Code relies on 9.1.1 ("meet standard(s) as listed in MIN 698") and 3.5.3–3.5.4 (equipment to be "efficient"; the Certifying Authority "may rely on compliance with standards").

> *[page 32]*
>
> **3.5.4** In determining whether an item is efficient, the Certifying Authority may rely on compliance with standards as recognised by the Administration. Where a Certifying Authority does not rely on an international standard, it shall clearly document the approval process used and the rationale and justification for not using the standard.
