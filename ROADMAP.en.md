# Roadmap

English (this page) ｜ [中文](./ROADMAP.md)

The phased plan for what comes next, the current known limitations, and the directions that were
evaluated and deferred — so that nobody (you or an AI) has to fall into the same holes again. The
concrete to-do list is in [TODO.en.md](./TODO.en.md); this file is about direction and background,
TODO is about what to do next.

## Current status (25 Oct 2026, v3.9.1): maintenance, improvements as the owner asks

The main features are finished and the project is in maintenance; since 28 Sep 2026 the owner has asked for a series of data checks,
visual upgrades and new features (one PR each; details in [CHANGELOG.en.md](./CHANGELOG.en.md)).
On 17 Oct 2026 the globe layout redesign was completed (v2.40.0–v3.0.0, seven steps: grouped toolbar, merged readout and legends, context panel, analyses in the panel, phone bottom drawer, first-visit start cards, shapes only on the globe), taking the major version to 3. On 18 Oct 2026 an interface review was worked through in three batches (v3.0.1–v3.2.0): corrected home page figures, Taiwan live readable in light wind ("generating now" first, one column on phones, an offline sketch map), a 7-day output curve on the home page, a current-chapter bar on Learn, line icons and grouped footer sources. From 19 to 25 Oct 2026 came two versions of the kids' page "Travel with the Wind" (v3.4.0–v3.5.0), the Wind now redesign (v3.6.0) and six friendlier-interface features (v3.7.0–v3.9.0: today's wind on Home, share cards in three formats, light mode, turbine scale, switchable everyday comparisons and 📍 Near me). The automatic Taiwan and international live-data updates keep running
(maintenance: "Maintenance" in [DEPLOY.en.md](./DEPLOY.en.md)). How to use the site: [docs/user-guide.en.md](./docs/user-guide.en.md). What is done:

- Four pages: Home, Taiwan live (dashboard, farm grid, charts, map, farm details, share cards), Global (3D globe 1980–2025 plus
  "2026 (latest available)", about 31,000 farm records (GEM 2026-02, Germany's MaStR), search and filters, pipeline, ports, foundation,
  events, sea-zone and live-data layers, Output, country comparison and indicators, makers & owners, Wind now, country profiles, the tour and four story tours) and Learn (13 chapters); the whole site
  is bilingual, with a single-file edition that opens offline and a public single-file "Global wind map" for the general public (the globe
  with the three basic layers only, v2.12.0).
- Visual upgrades (v2.14.0–v2.17.0): close-up turbines drawn on their foundation type with the transition piece; the farm card's
  cross-section and the close-up drawn to scale from real water depth, hub height and rotor diameter; a country-profile chart of new
  offshore capacity per year by foundation type; Learn chapter 7 on foundations; arcs from ports to the farms they served.
- Real turbine positions and models (v2.18.0–v2.22.x): the US from USWTDB, Germany from MaStR (which also adds the onshore farms GEM lacks; farm-level coverage 96%) and other countries from OpenStreetMap (ODbL, about 6,100 farms);
  a "2026 (latest available)" point on the timeline (official figures for 8 countries, the rest carry end-2025, marked); farm cards add distance to shore and estimated yearly output; France 2025 from SDES.
- v2.20.0–v2.28.0 "Output": rankings and same-model comparisons of measured yearly output for Taiwan (19 Taipower-owned farms), the US
  (EIA-923, 834 farms), Australia (AEMO, 64 farms) and Denmark (54 farms and 1,848 individually metered turbines), Great Britain added in v3.27.0 (Elexon B1610, 99 farms), plus "Taiwan · live
  samples" including private farms (an estimate from samples, never mixed with the official figures); the `pr-check` workflow on every PR.
- v2.21.0 a mean wind speed basemap on the globe (Global Wind Atlas at 100 m); v2.25.0 "Wind now" (NOAA GFS 10 m wind, refreshed every 6 hours by a schedule).
- v2.23.0–v2.24.x: four story tours (Taiwan's road to offshore wind, Europe offshore, China's rise, Floating wind; 11 stops each with
  bilingual narration); card photos now hand-checked Wikimedia Commons photos (65 farms and 18 milestones so far).
- v2.29.0–v2.30.0 the "Sea zones" layer: EEZ boundaries, Taiwan's 36 potential sites, Japan's 13 promotion zones and the offshore wind
  areas of 6 North Sea countries.
- 91 major events and incidents (the owner's 59 verified rows, 29 compiled from web searches and 3 from owner notices, each with sources;
  [docs/events.en.md](./docs/events.en.md)); 142 ports in 23 countries (China, Korea, the Philippines, Europe and the US added in v2.37.0; installation and O&M ports of offshore farms in v3.15.1–v3.16.1).
- Live data: live output for about 150 farms in Australia and Canada; v2.31.0–v2.34.0 added national wind totals for the UK (Great Britain, Northern Ireland), Ireland, Germany, France, Denmark, Belgium, Poland, Korea and Brazil and the Texas and California grids (totals only, 48-hour trend);
  v2.35.0–v2.36.0 the globe's "Live data" layer colours countries by coverage (partly covered countries only in the states or provinces with data). Sources and licences: [docs/live-data-sources.en.md](./docs/live-data-sources.en.md).
- v2.38.0 country comparison and indicators: the toolbar's "⚖ Compare" puts 2–4 countries side by side (cumulative curves and a table for the year); "Indicator" colours the map by year-end capacity, capacity per person, wind's share of generation, capacity factor or the year's additions (Ember yearly electricity data and Our World in Data population, CC BY 4.0); a yearly-additions chart in country profiles.
- v2.39.0–v2.39.1 "🏭 Makers & owners": capacity and yearly additions by turbine maker from the site's per-farm data (USWTDB, MaStR per-maker capacity, farm records) and owners of GEM's operating fleet by stake, always with the coverage (about 26% worldwide, 72% offshore, 93% Germany, 81% US) and a warning that shares are not market shares when under half is known.
- Data checks: country figures against official statistics (Taiwan's Energy Administration, Japan's JWPA); 886 record-level farm
  clean-up rules ([docs/data-cleanup.en.md](./docs/data-cleanup.en.md)), with a build check for farms lost to a wrong merge
  (`ORPHAN_OK`); 1,204 farms moved from GEM's province- or country-centre placeholders to township-level approximate positions (v2.37.0, [docs/data-locations.en.md](./docs/data-locations.en.md));
  offshore foundation types, steps 1–4 done and step 5 (China and Vietnam) under way (299 of 342 operating offshore
  farms have a known type, 88.2% of capacity; 35 Chinese and 5 Vietnamese farms still unknown); dimensions: at least one value for 280 farms and all three for 184 (twenty-three rounds, every
  figure with a quoted source checked by `tools/check_quotes.py`); the differences between GEM 2026-02 and the site's list checked one
  by one (v2.17.7); since v2.30.19 the globe's "Sources" dialog opens with "Limits of the data and open questions", computed from the loaded data.
- Time-sensitive checks: first round on 14 Oct 2026 (v2.38.1) — India's and Brazil's "latest available" figures updated to September, Taiwan's offshore farms (Taipower phase 2, Greater Changhua 4, Hai Long, Yude and Huanyang) and the offshore farms under construction elsewhere all checked with nothing to change; second round at the end of October (see "In progress" in [TODO.en.md](./TODO.en.md)).

The phased plans and ideas below are kept but not scheduled; when work resumes, read the hand-off at the top of
[TODO.en.md](./TODO.en.md) first (the "Next-step options": time-sensitive checks, yearly data updates, data quality and the features
not yet built), then re-rank the priorities by the "Principles".
Of phase 2 only the maker coverage of China and India (a source is needed) remains; of phase 3 only the teaching interactives; everything else not yet built is under "Owner's new plans (Sep 2026)" and "Possible directions".

## Next steps (compiled Sep 2026)

### Principles

- **Correct first, then richer**: data errors hurt credibility the most, so the duplicates, misplaced
  points and stale statuses listed in [docs/data-coverage.en.md](./docs/data-coverage.en.md) come first.
- **Every step keeps**: both languages (docs and UI), a working single-file edition, a fallback
  without WebGL, a usable phone layout, and a source for every number.
- **Ask the owner before anything that needs accounts or API keys, changes the deployment, or widens
  the site's scope.**
- Effort: small = within a day, medium = a few days, large = one to two weeks.

### Phase 1: data correctness + farm details v1 (suggested first)

| Item | What | Effort |
|---|---|---|
| Clean up duplicates and misplaced points | **Done (Sep 2026)**: after checking record by record, 77 duplicate, never-built or non-existent records were removed and 52 fixed (reasons and sources in [docs/data-cleanup.en.md](./docs/data-cleanup.en.md)); name matching now unifies Traditional and Simplified Chinese and compares zone codes; the countries whose farm sum exceeds the national figure went from 12 to 2; farms sharing a placeholder point are fanned out on the map. The remaining items to verify are in TODO | medium |
| Farm details v1 | **Done (Sep 2026)**: all of group A under "What farm details could add" below — standing within the country (capacity rank and share of national capacity at the timeline year), a phase timeline, nearby farms (within 30 km) and farms by the same developer (clickable to switch), OpenStreetMap / Wikidata / Global Wind Atlas links, report a data error, copy link to this farm | medium |
| Global farm search and filters | **Done (Sep 2026)**: search every farm by name, Chinese name, developer, turbine model or country; filter by status, type (onshore / offshore / floating), size and year, with the scope following the region selector; while any condition is set the map shows only the matching farms (even at world zoom), and the conditions go into the URL to share. Added at the owner's request: a **ports layer** of 55 offshore wind marshalling, manufacturing and O&M ports in 15 countries, each with sources, searchable, with a Ports tab and port cards; missing countries and ports are listed in TODO | medium |
| Farm-level coverage gap in China and India | **Assessed (11 Oct 2026; conclusion: upgrade GEM first, do not ingest registries)**: the gap (about 73 GW in China, 13 GW in India) is mostly the time lag of GEM 2026-02: national additions in 2024–25 exceed GEM's start-year sums by 76 GW in China and 7 GW in India (CWEA: 130 GW installed in China in 2025); the rest is sub-10 MW / distributed wind (China) and 1–5 MW small-owner machines (India; the REC registry's 458 wind rows average under 10 MW and have no location). None of the official sources checked offers a bulk per-farm list with positions, commissioning status and a clear licence: China's NEA publishes aggregates only ("版权所有，如需转载，请注明来源"), the green-certificate and licensing systems need a login, provincial allocation lists carry no coordinates or connection dates (and mirrors forbid republishing), the State Grid subsidy lists end in 2019; India's MNRE / CCDC give state totals, the SECI status sheet lists about 100 projects (district and phased commissioning dates, no coordinates; usable for status and start-year fixes, ≤1–2 GW), the REC registry has no locations, CEA's plant-wise list only shows a login page from this environment (to verify from another network), and the state agencies and data.gov.in were unreachable. Suggested order: (1) upgrade GEM as soon as the next release is out and re-check the clean-up rules (no licence risk, largest effect); (2) state the composition of the gap in the China and India profiles; (3) use Chinese provincial lists only to map placeholder farms to counties through `fetch_gem_locations.py`, never to add MW; (4) merge the SECI sheet for status and years only; never add farms from the REC registry or allocation lists. The 25 verified quotes are in `tools/research/coverage_2026-10_DQ.json` | large (deferred) |
| Automated checks | **Done (Oct 2026, v2.28.0)**: the `pr-check` workflow runs on every pull request: a Playwright smoke test (every page at desktop and phone widths, both single-file copies over `file://` online and offline, `tools/smoke_test.js`), syntax and JSON checks, `qa_farms.py` (no more farms outside their country than the known exceptions), a check that generated documents are up to date, and the version and changelogs (`tools/check_version.py`) | small |

### Phase 2: live data from other countries + comparisons

| Item | What | Effort |
|---|---|---|
| Live output in other countries | **Done (Sep 2026)**: Australia NEM, Alberta and Ontario, about 150 farms; farms with live data get a green ring. Oct 2026 (v2.31.0): a national "wind output right now" for Great Britain, Germany, France, Denmark, Texas and California; Belgium and Poland added in v2.32.0, Ireland, Northern Ireland and Korea in v2.33.0, and Brazil in v2.34.0. Next: Japan needs each grid operator's consent first; UK per-farm estimates (ask the owner first) (see [docs/live-data-sources.en.md](./docs/live-data-sources.en.md)) | medium–large |
| Country comparison | **Done (Oct 2026, v2.38.0)**: "⚖ Compare" in the toolbar puts 2–4 countries side by side — cumulative curves and a table for the year (additions, last 5 years, 10-year growth, per capita, share, capacity factor, largest farm) | medium |
| More metrics | **Done (Oct 2026, v2.38.0)**: the "Indicator" menu colours the map by capacity at year end, per capita, wind share of generation, capacity factor or added this year (Ember yearly data and OWID population, CC BY 4.0); the bar race ranks by the indicator too | medium |
| Yearly additions | **Done (Oct 2026, v2.38.0)**: a "capacity added each year" onshore / offshore bar chart in the country, continent and world profiles, plus the "added this year" indicator | small |
| Turbine makers and developers | **Done (Oct 2026, v2.39.0)**: the globe's "🏭 Makers & owners" — capacity and yearly additions by maker from the site's farm records (USWTDB, MaStR, farm records) and owners of GEM's operating units by stake, both with coverage. Next: maker coverage is very low for China and India (about 4% and 7%) and needs a citable per-farm model source | medium |

### Phase 3: context layers and deeper learning

| Item | What | Effort |
|---|---|---|
| Wind resource layer | **Done (Oct 2026, v2.21.0)**: Global Wind Atlas mean wind speed at 100 m (CC BY 4.0) as the globe's "Wind speed" basemap, in 1 m/s classes with a legend | medium |
| The wind right now | **Done (Oct 2026, v2.25.0)**: NOAA GFS (public domain) 10 m wind drawn as flowing particles, refreshed every 6 hours by a schedule, off by default | large |
| Offshore zones and sea areas | Taiwan's offshore wind zones, Japan's promotion zones, the North Sea countries' sea areas, exclusive economic zones (Marine Regions, CC BY). **Done (Oct 2026, v2.29.0–v2.30.0)**: the globe's "Sea zones" layer draws EEZ boundaries, Taiwan's 36 potential sites, Japan's 13 promotion zones (from each designation notice) and the official planned or leased areas of the North Sea countries (Netherlands, Germany, Belgium, Denmark, Scotland, Norway); England, Wales and Northern Ireland (The Crown Estate, whose licence adds restrictions) are left out by the owner's decision | medium |
| Story tours | Chapter-style tours such as Taiwan's offshore journey, China's rise, North Sea offshore and floating wind, linked with the Learn pages. **Done (Oct 2026)**: Taiwan's road to offshore wind (v2.23.0), Europe offshore, China's rise and Floating wind (v2.24.0), 11 stops each with bilingual narration and buttons in the matching Learn chapters | medium |
| Interactive teaching | Interactive charts for the power curve (wind speed → output), capacity factor, wake effects and falling costs (IRENA); a classroom mode | medium |

### Owner's new plans (Sep 2026)

Compiled 26 Sep 2026; data availability was checked the same day (anything not verified is marked as such).

**1. Extend the timeline into 2026 (latest available data)** · medium · **done (Oct 2026, v2.18.0)**: official figures for 8 countries in `tools/latest_wind.py`; the others carry end-2025, shown hatched

- Goal: one more point after end-2025. Call it "2026 (latest available)" rather than "September 2026": each
  country's latest official figure ends in a different month, and in September 2026 no source has September data
  yet. Tooltips show each country's month and source.
- Countries with an official 2026 figure (8, about 80% of the 2025 world total):
  - Taiwan: Energy Administration API (table 4-02, monthly, JSON, no key, onshore/offshore), July; it is the same
    series the site already uses for 2025.
  - USA: EIA-860M monthly generator inventory (Excel, onshore/offshore), August.
  - China: National Energy Administration, August total; onshore/offshore split only at quarterly press
    conferences (June).
  - India: MNRE monthly progress table, August.
  - Brazil: ANEEL SIGA open data (daily CSV, ODbL).
  - Germany: Deutsche WindGuard half-year reports (onshore and offshore), June.
  - France: SDES quarterly wind dashboard, June.
  - UK: DESNZ Energy Trends 6.1 (quarterly, onshore/offshore/floating), March; Q2 is due on 29 Sep 2026.
- Other countries carry their end-2025 figure forward, clearly marked (hollow or hatched), with no growth
  animation; the world total is labelled "some countries updated" or hidden.
- No-key automation: Taiwan, USA, Brazil, UK (the UK link changes with each release); China, India, Germany and
  France need manual monthly or quarterly entry.
- Where a source's scope differs from the site's, plot "site 2025 + this year's additions from that source",
  labelled as an estimate, to avoid false jumps from switching sources.
- Farm layer: farms commissioned in 2026 (e.g. Taiwan's Hai Long and Greater Changhua 2b & 4) need their status
  and year updated one by one.

**2. Offshore foundation-type layer** · medium (Europe, floating, Taiwan/Japan/Korea/USA) / large (China, Vietnam) · **owner's decision (2026-09-27): collect it step by step**

- Goal: a switchable layer, like onshore/offshore, that colours offshore farms on the same globe by foundation
  type: monopile, jacket (piled), jacket (suction bucket), tripod/tripile, gravity-based, high-rise pile cap
  (common in China), low pile cap (Chinese tidal flats, added 9 Oct 2026), floating (semi-submersible, spar, barge, TLP), mixed, and "fixed-bottom, type unknown". The
  legend always says how many farms and what share of capacity are classified; country profiles add a bar per type.
- Data (checked Sep 2026):
  - The only open dataset with a foundation type per farm is OSPAR Offshore Renewables 2024 (CC0). It covers the
    North Sea and NE Atlantic only (not the Baltic or Mediterranean) and matches about 107 of the site's 393
    operating offshore farms (about 34% of their capacity).
  - EMODnet only says fixed or floating; GEM only hard mount or floating; Wikidata has no such property; English
    Wikipedia lists have no foundation column (German farm articles do, in the infobox); 4C Offshore is paid and
    forbids reuse, so it cannot be used; Taiwan has no official list, so each project needs the developer's pages or
    EIA documents.
- Method: a per-farm table like `tools/farm_cleanup.py` (country, name, source → type + source link, with a note
  for mixed farms). Seed it from OSPAR and confirm each match by hand, then add the rest of Europe, floating farms
  and Taiwan/Japan/Korea/USA: an estimated 2–4 days for about 199 farms (45% of capacity). China and Vietnam (about
  194 farms, 55% of capacity) need Chinese and Vietnamese sources, an estimated 50–70 hours; ask the owner before
  starting. Until then they show as "fixed-bottom, type unknown".
- Order of work (the owner decided on 2026-09-27 to collect the data step by step): one PR per step, and the layer
  shows whatever has been collected so far. The legend and country profiles always give the number of classified
  farms and their share of capacity; farms not yet classified show as "fixed-bottom, type unknown" or "floating,
  type unknown" from the existing fixed/floating split, never a guess.
  1. Europe within OSPAR's coverage (North Sea and NE Atlantic, about 107 farms): a per-farm table and a check
     script, each match confirmed by hand, then the layer itself.
     **Done (Sep 2026, v2.7.0)**: 99 farms (`tools/farm_foundations.py`; farm-by-farm list in
     [docs/foundations.en.md](./docs/foundations.en.md)). OSPAR does not always describe what was built: 10 German records
     say “any of these”, 4 differ from the construction records, and so does the western part of Hornsea One in the UK.
     So every German farm uses German Wikipedia (with construction records), and every other disagreement cites a second
     source; Hohe See, Frederikshavn and Belwind's Haliade demonstrator are left out for now. The map folds the types into
     four colour groups by structure (three hues plus two neutrals, checked for colour-blind readers): monopile, steel frame,
     floating and other fixed-bottom, plus “type unknown”.
  2. The rest of Europe (Baltic, Mediterranean and others): developers' pages, German Wikipedia infoboxes and
     similar, with a source for every farm.
     **Done (Sep 2026, v2.8.0)**: 41 farms (the Baltic, the Mediterranean, the IJsselmeer, and UK, German and French farms
     finished after OSPAR 2024). Every farm cites a developer, construction contractor, trade press, government document or
     Wikipedia, and each quoted passage was checked against the page; where OSPAR only has the consented design, a
     construction source is always added (Moray West, for example, was consented with jackets but built on monopiles). Two
     types were added to the “other fixed” colour group (colours unchanged): cofferdam and rock-anchored. Hohe See and
     Belwind's Haliade demonstrator now have sources; at the Frederikshavn test site it is still unclear which turbine is
     left at sea, so it stays out. The checks also corrected 26 farm records (status, capacity, location, duplicates and
     farms never built); see [docs/data-cleanup.en.md](./docs/data-cleanup.en.md). Every operating offshore farm in Europe
     except Frederikshavn now has a known type.
  3. Floating farms.
     **Done (Sep 2026, v2.9.0)**: the 19 floating farms in the table have a sub-type (spar, semi-submersible, barge or
     tension-leg platform), 15 of them operating (260.8 MW). Every farm cites a technology provider, developer or government
     document, and each quoted passage was checked; Fukushima's three demonstrators had different types, so its note lists
     each one. The checks also corrected 20 farm records (EFGL, EolMed and the Goto Offshore Wind Farm, which only started
     in 2026, are listed as under construction with a note; duplicates and farms never built were removed). Four floating
     units in China are not yet in the data (see TODO).
  4. Taiwan, Japan, Korea and the USA: developers' websites and EIA documents.
     **Done (Sep 2026, v2.10.0)**: 36 farms (Taiwan 11, Japan 11, Korea 6, USA 8), taking operating offshore farms with a known type
     from 144 (38.2% of capacity) to 167 (42.3%); every operating farm in Taiwan and the USA has a type, as do 9 of the 10 in Japan
     and 6 of the 7 in Korea. Every farm cites a developer, construction contractor, government document or trade press, with each
     quoted passage checked against the page (Japanese and Korean pages in their own encodings, PDFs page by page) and 4C Offshore
     never cited; farms inside Japanese ports follow NEDO's classification of support structures (a “dolphin” is a high-rise pile cap).
     Greater Changhua 2b & 4 (66 suction-bucket jackets) and the single suction-bucket jacket at the Southwest demonstration are given
     as a sub-type or in the note. Two farms whose type could not be found (Eurus Akita Port in Japan and the 15 intertidal turbines of
     Yeonggwang Wind in Korea) are listed as “checked but left out”, with the reason on their cards. The research also produced 24 rules
     correcting farm records (3 duplicates merged, status and years, capacity, turbines, locations); see
     [docs/data-cleanup.en.md](./docs/data-cleanup.en.md).
  5. China and Vietnam: ask the owner once the first four steps are done.
     **Under way (Sep 2026, v2.11.0)**: 4 Chinese farms added from the owner's case-by-case review of 27 Sep 2026 (Donghai Bridge
     phase 1 on high-rise pile caps, CTG Rudong H6 on monopiles, Rudong H10 on 77 monopiles and 23 composite buckets, Zhangpu Liu'ao
     phase 2 on four-pile jackets), with a new “composite bucket” type (in the “other fixed-bottom” colour group, no colour change).
     v2.11.1 adds CGN Rudong H8 (49 monopiles and 16 all-steel buckets, also backed by CGN's foundation-monitoring contract).
     From 30 Sep 2026 the rest were checked batch by batch (developers, construction contractors, sea-use assessment reports and completion
     environmental acceptances published by local governments, trade press), every quoted passage checked with check_quotes (except the China
     Three Gorges pages for Rudong H6 and H10, unreachable from the checking environment; see TODO). As of 15 Oct 2026 (v2.39.1): 106 of China's 141
     operating offshore farms are known (about 77% of capacity) and 15 of Vietnam's 20; worldwide 299 of 342 (88.2% of capacity). The remaining
     leads, and why some farms could not be found, are in TODO.

**3. Status of work vessels (installation vessels, "mother ships")** · **verdict: not doing it (owner's decision, 2026-09-27)**

- Live positions need AIS. The only free real-time source, aisstream.io, needs an account and API key (which by
  project rule needs the owner's approval), has no written terms that allow public redisplay, and users report
  almost no data in Asia. Most of Taiwan's offshore farms are 45–85 km from the only volunteer receiver on the
  west-central coast (Changhua City), beyond the usual range of shore-based AIS.
- Other sources: Global Fishing Watch is about 4 days late, non-commercial only and needs a token; the Danish
  Maritime Authority's daily files are 2–3 days late; US MarineCadastre is about 3 months late; Norway's
  BarentsWatch covers Norwegian waters only; AISHub requires your own receiver; MarineTraffic, VesselFinder and
  Kpler (Spire) are paid and must not be scraped. There is also no complete, citable open list of installation
  vessels (it would have to be built from Wikidata and owners' fleet pages).
- A key-free alternative for Taiwan (about 1–2 days): Taiwan International Ports Corporation open data
  (Government Open Data License) lists berths and port calls; wind-farm work vessels are marked "wind farm work",
  and their previous/next port is a wind-farm code (e.g. TWOWP1 = Formosa 1, TWOWP6 = Zhong Neng). That would show
  which work vessel is in which port and which farm it is heading to — port calls, not live positions at sea.
- The owner decided on 2026-09-27 to do neither the live positions nor this port-call alternative. The research
  above is kept so it does not have to be repeated.

**4. Important transport and assembly ports** · **done (Sep 2026)**: see "Global farm search and filters" in phase 1.

### Engineering and open data

- **Data download**: export the farms and country data in the current view as CSV / GeoJSON (with
  licence and citation).
- **Embedding and sharing**: an `?embed=1` compact mode for iframes on the lab's website or in news
  stories; image cards and screenshots; export the year animation as a video.
- **Performance**: split the farm data into chunks or a binary format and parse it in a Web Worker to
  shorten the first wait on the globe; optionally a PWA offline cache (another offline option besides
  the single-file edition).
- **Accessibility**: keyboard operation, screen-reader summaries, colour-blind-safe colours and
  patterns; bar and table views side by side.
- **Data versions**: show the data version and date on the site and in the single-file edition after
  each data update.

### What farm details could add (full list)

Selecting a farm currently shows its name, status, commissioning year, country, total capacity,
turbine model, developer, audit notes and a Wikipedia photo and summary; its standing within the country
(at the timeline year: capacity rank among the country's operating farms listed here, rank among onshore
or offshore farms, and share of national installed wind capacity; pipeline projects are ranked among the
country's pipeline); a phase timeline for farms with two or more phases; nearby farms (within 30 km, by
distance) and other farms by the same developer (same country first, then by capacity), clickable to
switch; links to a satellite map, OpenStreetMap, a wind resource map (Global Wind Atlas), a photo search,
the GEM project page, Wikidata and the source; and at the bottom "Copy link to this farm" and "Report a
data error" (a GitHub issue pre-filled with the name, coordinates, capacity and deep link). Farms in
Taiwan, Australia and Canada also show live output. It could also show:

**A. No new data needed (phase 1) — done in Sep 2026**

- Nearby farms (within 30 km) and other farms by the same developer, clickable to switch. Farms on a
  shared placeholder point get no nearby list; developers are matched on normalised owner names (legal
  forms, generic words and country names removed, plus aliases for a few common groups), preferring a
  missed match to a wrong one
- A phase timeline (for farms with two or more phases); the farm's capacity rank and share within its country
- More links: OpenStreetMap, Wikidata (the item itself when a Wikipedia article is found, otherwise a
  search) and Global Wind Atlas — tested in Sep 2026, the URL format is
  `globalwindatlas.info/<language>/shared/<GeoJSON point>`, which opens zoomed in on the site with the
  mean wind speed layer (the full point analysis needs one more click on the point in GWA)
- "Report a data error": opens a GitHub issue pre-filled with the farm's name, country, coordinates,
  capacity, status, owner, dataset and deep link (field labels in both languages)
- A "copy link to this farm" button (the single-file edition copies the official site's link)

**B. Needs new data (phases 2 and 3)**

- Estimated annual generation, equivalent households and avoided CO₂: capacity × the country's
  average capacity factor (Ember), clearly labelled as an estimate. **Estimated yearly output done (v2.18.0)**
- Links and fields from national registries: the US USWTDB (location, model, hub height and rotor
  diameter of every turbine; public domain), Germany's MaStR (every unit), the Danish Energy Agency
  turbine register, the UK REPD (planning status), Taiwan's EIA document search. **USWTDB (v2.18.0), MaStR (v2.22.0) and the Danish
  Energy Agency (measured output, v2.27.0) done**
- A turbine spec card: model → rated power, rotor diameter, hub height (a table of common models)
- Live and historical output: Taiwan already has it; the UK, Australia and others can be done per farm
  (see phase 2); annual generation and capacity factor (US EIA-923 monthly plant data, Taiwan's
  dataset 37331, ENTSO-E). **Measured yearly output done**: US EIA-923, Taipower-owned farms, Denmark, Australia's AEMO
  (the Output dialog, v2.20.0–v2.28.0) and Great Britain's Elexon B1610 (99 farms, v3.27.0)
- Offshore farms: distance to shore, water depth (GEBCO), foundation type. **Done**: distance to shore (v2.18.0), foundation types
  (being collected step by step), water depth / hub height / rotor diameter (sourced farm by farm, not estimated from GEBCO)

### Live generation in other countries

The results of testing each source in Sep 2026 are in [docs/live-data-sources.en.md](./docs/live-data-sources.en.md). In short:

- **Per farm, close to real time**: Australia's eastern grid (NEM; about 100 farms, measured every
  5 minutes, no key), Alberta (about 50 farms, about 1 minute) and Ontario (45 farms, hourly). For the
  UK's ~290 units only *planned* output is live and metered output comes about two weeks later, so
  per-farm values must be labelled as estimates.
- **Free key, server-side only**: eight Dutch offshore farms (NED) and European units of 100 MW or more
  (ENTSO-E, per unit up to 5 days later).
- **National or regional totals only**: the UK, Germany, France, Belgium, Poland and Brazil (readable
  straight from the browser); Denmark, Ireland, Texas and California, Japan and South Korea (need
  Actions). No usable public live data for China or India.
- **Suggested order**: Australia NEM → Alberta + Ontario → UK (estimates) → Netherlands / ENTSO-E (keys);
  the national panel can come first (six sources done in Oct 2026). No per-farm source has coordinates, so a hand-maintained
  "unit code → farm" table is needed (a few hundred rows); fold new countries into the existing
  scheduled commit.

## Known limitations (current state — not bugs, but worth knowing)

- **Taipower's live generation (dataset 8931) has been unreachable from overseas cloud hosts since 09:30 UTC on 27 Nov 2026**: GitHub-hosted runners and an AWS host in the US both finish TLS, then `service.taipower.com.tw` sends nothing; genary.json on `www.taipower.com.tw` is a CloudFront 403 ("Request blocked"), and browser headers do not change that. The dataset lists no second host. The scraper no longer writes an old snapshot as if it were new; restoring the updates needs a self-hosted runner in Taiwan (see DEPLOY.en.md). The international live sources from the same schedule are unaffected.
- **The supply/demand report cannot be truly live**: the primary source
  `www.taipower.com.tw/.../sys_dem_sup.csv` returns 403 when fetched from GitHub Actions, most likely a
  WAF blocking cloud addresses; browser headers and a Referer do not help (checked again on 4 Dec 2026 from AWS in the US: still CloudFront "Request blocked"). The fallback is the
  government open dataset 19995, which has one row per day but is published monthly (around the 5th, up to the end of the
  previous month; its update frequency is "monthly"), so it lags by up to about five weeks, not just one day. The frontend labels it honestly as "not live, as of YYYY-MM-DD" and never pairs it
  with the live wind output.
- **The 37331 backfill is a quarterly file, not a daily one**: it was expected to fill gaps in the
  7-day trend window, but the data lag 4–5 months, so it can never fill recent gaps. It is now a
  long-term archive (monthly files in `data/archive/` / `wind_archive_daily.json`) for monthly, quarterly and
  yearly trends; gaps in the recent trend still depend on the scraper's own sampling.
- **Development timelines were deepened for 15 offshore farms only**: individual onshore farms and
  aggregate items such as "other Taipower-owned / other purchased wind" have no verifiable public
  records (EIA, construction start dates, …), so they keep their short one-line descriptions; nothing
  was invented.
- **Wind speed is an onshore station reference only**: Central Weather Administration stations are on
  land or on the coast; offshore farms (especially those 35–60 km out) have no real hub-height (100 m+)
  measurements, so the nearest station is used as a reference, which the frontend states clearly. CWA
  buoys (offshore sea-state observations) were evaluated, but there are few of them and most are far
  from the farms, so that was deferred (see "Directions evaluated and deferred").
- **Time-sensitive farm progress needs re-checking**: the following were the latest known progress
  when written, but the projects are still moving and the dates will change:
  - Taipower Offshore Phase 2 (checked 6 Oct 2026): all 31 foundations and the cables are in; turbine installation started on 28 Sep 2026,
    and Taipower aims to finish by year-end and connect in H1 2027
  - Hai Long 2 & 3: Northland's Q2 2026 report keeps completion in 2027 (listed here as under construction)
  - Greater Changhua 2b & 4 (Ørsted, one 920 MW project): 2b has been counted in Taipower's installed capacity since 18 Sep 2026; 4 was
    still in trial operation on 6 Oct 2026, so the project is not yet in full commercial operation
  - The live page's installed capacity and "in trial operation" follow Taipower's live data automatically (`syncCaps` in `live.js`); the
    farm layer's status and year are changed by hand in `tools/farm_cleanup.py`
- **Git history keeps growing**: `scrape.yml` commits about every 30 minutes (started by the external trigger, see DEPLOY.en.md), about 17,000 commits
  and about 100 MB (packed) a year. It works, but the repo grows; the long-term archive is split by month (`data/archive/`, about 3.1 MB in total in Sep 2026) so the weekly
  backfill only rewrites the current month, and since v2.12.6 the single-file builds go to a Release instead of git.

### Global (3D globe)

- **The global data is a yearly snapshot and does not update itself**: country capacity runs to the end
  of 2025 (plus a "2026 (latest available)" point for 8 countries, kept in `tools/latest_wind.py` and updated by hand every quarter);
  the farm layer is GEM's Global Wind Power Tracker, February 2026 release. Updating means
  running `tools/` by hand (see "Updating the global data" in the README); there is no schedule.
- **The two parallel versions have been merged into this site** (Sep 2026): the "Global wind power
  development map" wind-history-map (2026 edition) and the "Global wind development atlas v3, Taiwan/Japan
  audited" are no longer developed and are maintained only in this repo. Taken over: the audited
  version's official Taiwan/Japan series, the farm audit for both countries, GEM's February 2026 country
  totals and the coverage idea; the 2026 edition's 177 curated pipeline projects, its list of small
  Japanese farms and their coordinates. Deliberately left out (with reasons): the 2026 edition's German
  MaStR turbine clusters and PyPSA farms (they overlap GEM with different names and extents and would be
  counted twice), lake and river vectors (this site uses raster relief / satellite basemaps), and
  "on hold" projects (like GEM's shelved projects, not included); the audited version's "data coverage"
  map mode (here it is the coverage bar in the country profile). Auto-rotate only worked in the global
  view in all three versions and depended on the frame rate; this site now rotates by seconds and in
  any view.
- **Farm capacity vs national year-end statistics**: Taiwan's and Japan's farms count from their
  full-completion year and the difference is shown (farm-level coverage about 89% and 87%). Farms
  elsewhere come from GEM at full nameplate capacity, so a farm still being connected in stages may
  appear at full size in its commissioning year and sums can exceed the national figure; the national
  figures are the official statistics. Making farms appear stage by stage needs stage-by-stage grid
  connection data (see the ideas below).
- **GEM versions now agree** (30 Sep 2026, v2.13.0): farms, pipeline projects and the country pipeline totals are all GEM's February 2026
  release.
- **1980–1999 is mostly estimated**: most countries' early yearly figures are interpolated from a few
  years of statistics; use them for trends only.
- **GEM coordinates are often approximate**: errors that the project names make obvious have been fixed
  (see `COORD_FIX` in `tools/build_farms.py`) and phases more than 25 km apart are split; undiscovered
  errors may remain. `tools/qa_farms.py` lists farms outside their country's borders; the remaining
  ones are explainable exceptions, except Pohjoinen in Finland (coordinates in Norway), which could not
  be verified and is not fixed.
- **Small islands are not in the 1:50m borders**: islands such as Penghu and Shengsi have no border
  polygon, so their shape is missing on the "plain" basemap (the relief and satellite basemaps show
  them); their farms still work, but clicking empty island land does not select a country.
- **Third-party services**: the Wikipedia API is rate-limited (cloud environments were observed getting
  429), in which case the info card shows links only; the zoomed-in Esri tiles are attributed per
  Esri's terms, and if the service fails only the close-up detail is lost.
- **Crimea**: Natural Earth draws Crimea as part of Russia by default; this site assigns it to Ukraine
  per UN General Assembly resolution 68/262, matching the country GEM gives its wind farms
  (`tools/build_borders.py`).

## Directions evaluated and deferred (with reasons, to avoid repeating the research)

- **Other energy sources (solar, nuclear, fossil, hydro, etc.) and an energy-transition comparison**: discussed on 2026-10-04
  with three mock-ups (in the conversation only, not in the repo): (1) a flat "energy transition" page with a glyph chart of one
  column per year (wind at the base in colour, other sources grey), one year's fleet, and a before/after view around events
  (Taiwan, Japan, Germany); (2) an "other sources (background)" layer on the 3D globe, with other plants as grey glyphs lower than the
  turbines while wind farms stay coloured and spinning; (3) a second version where each source can be selected on its own or together,
  each with its own 3D model (solar arrays sized by capacity, cooling towers, halls and stacks, dams, etc.), country glyph groups
  (one unit for every source, e.g. 20 GW per glyph) or columns from far away, and "Map + bars" showing a country's or continent's
  amounts, shares and yearly changes for 2000–2025.
  The owner's conclusion (2026-10-04): it became cluttered and took the focus away from the turbines, so **back to wind for now;
  discuss again later**. Decisions to keep if this restarts: wind first, other sources as a background that can be switched off (off
  by default on the site); dataset-level citation only for other sources, no record-by-record checks; no population layer for now;
  show the changes observed around events without claiming causes.
  Data: individual plants from the GEM trackers (public bucket `interim_maps/`: gcpt, gogpt, gnpt, ght, gspt, ggpt, gbpt; CC BY 4.0;
  the map files carry retirement years only for coal and no years at all for nuclear; about 80,000 solar records with a size threshold
  and no rooftop solar); national and continental capacity and generation from Ember's yearly electricity data (CC BY 4.0, 2000–2025,
  geothermal folded into "other renewables"). Note: per Ember, wind was only about 4% of Taiwan's 2025 generation, so with other
  sources switched on wind all but disappears; a comparison belongs on its own tab, and other plants on the globe should be off by default.
- **Work-vessel status (live AIS positions and Taiwan International Ports Corporation port calls)**: evaluated in Sep 2026; the owner decided on 2026-09-27 not to do it. The free real-time source needs a key, has no redistribution terms and barely reaches Taiwan's waters, and port calls only show which port a vessel is in. Details are in item 3 of "Owner's new plans (Sep 2026)" above.
- **Energy Administration monthly/annual statistics API**
  ([ea01.moeaea.gov.tw](https://ea01.moeaea.gov.tw/a0303/02/database/api/)): too coarse (monthly data)
  and overlapping heavily with the existing live + 90-day daily data; it would not tell a new story.
- **CWA buoy data** (offshore sea-state observations, not land stations): in theory it would improve
  the wind reference for offshore farms, but there are few buoys and most are not near the farms, so
  the benefit is limited.
- **Ministry of Environment offshore-wind ecological monitoring** (bird and white dolphin monitoring
  reports): local measurements would be more convincing than the international studies the information
  pages cite now, but the data are mostly PDF reports — unstructured and not machine-readable. Revisit
  when a structured source exists.
- **GEM's 2026 farm data is in use** (30 Sep 2026, v2.13.0): the GeoJSON in GEM's public bucket,
  `publicgemdata.nyc3.cdn.digitaloceanspaces.com/interim_maps/gwpt_map_2026-02.geojson` (different field names from the 2025-02 CSV and no
  retired year; `tools/build_farms.py` maps the fields back to the CSV names and fills the retired years from
  `data/global/sources/gem_retired_years_2025-02.json`). For the next GEM release, build once with `CLEANUP_LENIENT=1` and rewrite the
  clean-up rules that no longer match, one by one.
- **The WAF block on the live supply/demand report**: retrying with a real browser User-Agent and
  Referer still returned 403, so the block is at the source-address level, not about headers. The same
  result was measured again on 4 Dec 2026. Fixing it needs a different execution environment (the runner
  in Taiwan in DEPLOY.en.md); a code change alone cannot solve it. Since the same day the open-data host
  `service.taipower.com.tw` fails differently (TLS succeeds, then no bytes) and needs that same move.

## Possible directions (ideas, not yet in TODO)

- **Long-term supply/demand trends**: wind already has three layers ("live → 7 days → 90-day long-term
  trend"), while supply/demand has only one (live, or the daily fallback). Following the wind approach,
  `grid_status` could get a rolling history, a long-term archive and a trend chart showing the operating
  reserve rate over time, perhaps overlaid with wind's contribution for a correlation analysis.
- **Other energy sources**: the site focuses on wind, but the genary data also covers hydro, solar,
  thermal and nuclear units (the scraper already fetches them and keeps only the wind rows). A
  "live monitor for all sources" would only be a frontend job, but it is a major scope decision — confirm
  with the owner first instead of turning this into a whole-grid monitoring site on your own.
  Discussed with mock-ups on 2026-10-04; the owner decided to defer it (see "Directions evaluated and deferred").
- **Onshore farm timelines**: if more verifiable public information becomes available for onshore farms
  (e.g. local government releases, the EIA tracking system), fill them in the same way as the 15
  offshore farms.
- **Stage-by-stage grid connection**: with stage-by-stage connection data (for Taiwan, compiled from the
  Energy Administration and developer announcements), farms could appear stage by stage on the timeline
  and farm sums would track the national year-end figures more closely. The data format already
  supports it (`ph` in `wind_farms.json`: an array of [year, MW]).
- **Small onshore farms**: GEM only covers onshore farms of 10 MW and above; small onshore farms in
  Taiwan, Japan and elsewhere can be added from local data.

## Deployment stability

- GitHub disables scheduled workflows in a public repo after 60 days without activity. In a period without development
  the repo may count as inactive, and when that happens the site shows no error, only the
  last data it got. `keepalive.yml` (added Sep 2026) re-enables the schedules through the GitHub API on the 1st of each
  month, without making commits ("Maintenance" in `DEPLOY.en.md`). For more punctual schedules and no commit pile-up,
  switch to a Cloudflare Worker Cron (option B in `DEPLOY.en.md`).
