---
title: "ZQM Observatory"
seo_title: "ZQM Observatory — Public Records, Mapped and Verifiable | ZQM Computing"
description: "The ZQM Observatory turns public data into mapped, verifiable intelligence. Its first data product, Florida permit and RAI intelligence, is in development across all five water management districts."
breadcrumb_title: "Observatory"
---

The ZQM Observatory turns public data into mapped, verifiable
intelligence: land, water, and infrastructure context fused with the
public record — permits, agency correspondence, and the people and
firms named in them. Volusia County, Florida is its proving ground,
and the pattern is built to travel.

It is shared craft, stated plainly: we read the same public record
any practitioner can read, and we structure it so its provenance,
gaps, and changes can be checked. Nothing here is collected from
private, credentialed, or paywalled sources.

**Status, honestly dated:** this page describes the Observatory as of
December 14, 2026. The dated map snapshot and its supporting summary
and GeoJSON files are publicly accessible for information and map
viewing. This limited public access is not an open-data release and
does not grant redistribution or commercial-use rights in the
publisher-created derived product.

## First data product: permit & RAI intelligence

Florida environmental resource permit (ERP) records are fragmented
across agency portals, PDFs, and correspondence. Permit Intelligence
structures them as a living, verifiable dataset:

- **Ingestion with provenance.** Each document — or, for live
  collection, each document-index row — is fingerprinted (SHA-256)
  and stored with its source and retrieval date. New and revised
  documents produce change events, never silent overwrites.
- **Conservative classification.** Documents are classified as RAI
  letter, substantive response, partial response, fee receipt,
  extension request, administrative, permit issued, technical staff
  report, plans, or other, with a confidence value and auditable
  reasons. A fee gate runs first: a fee receipt can never close an
  RAI item. Mistaking a receipt for an answer is the expensive
  error, so the asymmetry is deliberate.
- **RAI item extraction.** Individual agency Requests for Additional
  Information are extracted with discipline, requested deliverable,
  and deadline, each linked to its source document.
- **Reconciliation, not assumption.** Responses are matched against
  open items with a stated rationale — `addresses`,
  `partially_addresses`, `does_not_address`, or `fee_only`. An item
  is "resolved" only on agency or human acceptance, never on a
  heuristic match alone.
- **Uncertainty flagged, not asserted.** Consultant and party
  relationships (applicant, engineer, environmental consultant,
  agent, landowner) carry confidence; anything below threshold is
  flagged uncertain — a prompt to verify, not a finding.
- **Geospatial overlay.** Permit records sit in their parcel,
  wetland, and watershed context, so "what is being permitted near
  this watershed, and what did the agency ask for?" is one question,
  not two research projects.

Extraction and reconciliation are heuristic today (numbering and
keyword patterns). The confidence attached to an item is a judgment
band assigned by the extractor's rules, not a measured probability,
and it is labeled that way wherever it appears.

## District coverage — verified status as of December 13–14, 2026

All five Florida water management districts sit behind one adapter
interface. A district named here is not necessarily a live
collection; the status column is the claim, and it is dated.

| District | Status |
| --- | --- |
| St. Johns River (SJRWMD) | Integrated and live-verified December 13, 2026. Metadata-index only: the district's robots.txt allows the document index and disallows document downloads, so document files are never fetched. |
| Suwannee River (SRWMD) | Integrated and verified against known permits; same hosted platform and robots posture — metadata-index only. |
| Northwest Florida (NWFWMD) | Integrated and verified against known permits; metadata-index only, downloads not fetched. |
| South Florida (SFWMD) | Partial. Public ArcGIS permit metadata is live-verified; the permit-file document surface sits behind a login, is not collected, and is not circumvented. |
| Southwest Florida (SWFWMD) | Verification pending. The district is reachable and its robots posture is clean; its ArcGIS backend was outside its 06:00–22:00 ET service window at last check, so verification awaits an in-hours retry. No live collection yet. |

Blocked or failed sources are recorded as collection failures with
their error — never interpreted as "no activity." Absence of
documents for a district means "not collected," never "nothing
happened."

## Map dashboard — snapshot of December 14, 2026

<!-- markdownlint-disable MD033 -->
<link rel="stylesheet" href="/computing/demonstrators/parcel-web-map/vendor/maplibre-gl.css">

The map below renders the current snapshot: the five water
management district boundaries colored by integration status, and
the monitored permits with verified coordinates. It is a dated
snapshot (December 14, 2026), not a live feed. **RAI figures shown
with the map are demo data** and are labeled demo wherever they
appear. The map and its supporting snapshot files are publicly
accessible for viewing. That access is not an open-data license:
redistribution or commercial use of the publisher-created derived
product requires an individual license from the publisher; a fee
may apply. Upstream district geometry remains public-record source
material, with attribution and quality notices.

<ul>
<li>Districts integrated: <span id="obs-stat-districts">3 verified + 1 partial + 1 pending of 5</span></li>
<li>Permits monitored: <span id="obs-stat-permits">3</span> (all SJRWMD, all with verified coordinates)</li>
<li>RAI items: <span id="obs-stat-rai">20 open (demo), median age 453 days (demo)</span></li>
<li>Snapshot date: <span id="obs-stat-snapshot">2026-12-14</span></li>
</ul>

**Supporting snapshot files (publicly accessible for viewing):**
[Summary JSON](/observatory/data/summary.json) ·
[Permit boundaries GeoJSON](/observatory/data/permits.geojson) ·
[Derived permit points GeoJSON](/observatory/data/permit-points.geojson) ·
[District boundaries GeoJSON](/observatory/data/districts.geojson).

Their availability supports public inspection of the map snapshot;
it does not grant open redistribution or commercial-use rights in
the publisher-created derived product.

<fieldset>
<legend>Map layers</legend>
<label><input type="checkbox" id="obs-toggle-districts" checked> District boundaries</label>
<label><input type="checkbox" id="obs-toggle-boundaries" checked> Permit boundaries</label>
<label><input type="checkbox" id="obs-toggle-points" checked> Permit points</label>
</fieldset>

<fieldset>
<legend>Basemap</legend>
<label><input type="radio" name="obs-basemap" id="obs-basemap-streets" checked> Streets</label>
<label><input type="radio" name="obs-basemap" id="obs-basemap-aerial"> Aerial imagery</label>
</fieldset>

<p>
<button type="button" id="obs-fit-permits">Fit to monitored permits</button>
<button type="button" id="obs-fit-florida">Fit to Florida districts</button>
</p>

<div id="observatory-map" role="region" aria-label="Map of Florida water management districts by integration status, with monitored permit boundaries and points near Gainesville" style="height:560px;width:100%;max-width:100%;border:1px solid #888;"></div>

<p id="observatory-map-status" role="status">Loading the December 14, 2026 snapshot. If the map does not load, the table below lists the same records; a loading failure means data was not collected in this view, never that nothing happened.</p>

<p><strong>Legend.</strong> District fill: green = integrated and
verified; amber = partial; gray = verification pending. Blue
polygons = district-published permit project boundaries
(screening-grade location-map polygons, not surveyed footprints).
Red points = derived boundary centroids, for marker placement
only.</p>

<p><strong>Sources.</strong> District boundaries: SWFWMD public
WMDBoundary service, retrieved December 14, 2026, at full detail
as published (no simplification or coordinate rounding applied) —
general cartographic boundaries, not legal or survey
boundaries. Permit boundaries: SJRWMD EPermit_ERP public GIS
(Pending layer), retrieved December 14, 2026, at full detail as
published; applicant-supplied
location-map polygons, screening-grade. Basemaps: OpenStreetMap
contributors (streets) and USDA / USGS The National Map
Orthoimagery (aerial). Fifteen demo overlay polygons from the seed
dataset are excluded from these map layers.</p>

### Monitored permits in this snapshot (table)

| Permit | District | Status | Coordinates | RAI summary |
| --- | --- | --- | --- | --- |
| SJRWMD-15570-92 — UF Surge Area Flooding | SJRWMD | Issued, petition not final | Verified district-published boundary polygon; centroid derived from it (retrieved 2026-12-14) | 20 open RAI items (demo), median age 453 days as of 2026-12-14 (demo) |
| SJRWMD-15570-97 — UF 705 Housing Development | SJRWMD | Permitted; no Technical Staff Report posted in the December 2026 public portal corpus | Verified district-published boundary polygon; centroid derived from it (retrieved 2026-12-14) | None extracted in this snapshot |
| SJRWMD-15570-104 — Graham Stormwater Improvements | SJRWMD | Permitted; no Technical Staff Report posted in the December 2026 public portal corpus | Verified district-published boundary polygon; centroid derived from it (retrieved 2026-12-14) | None extracted in this snapshot |

<script src="/computing/demonstrators/parcel-web-map/vendor/maplibre-gl.js"></script>
<!-- Cache-bust: app.js is served with Cache-Control max-age=14400, so
     the ?v= value must change whenever static/observatory/app.js
     changes (it is the first 12 hex of the file's sha256), or
     returning browsers will keep executing the previous version
     against fresh HTML. -->
<script src="/observatory/app.js?v=5e9ba5d63ab8"></script>
<!-- markdownlint-enable MD033 -->

## Worked example (demo, labeled demo)

The demo seed is SJRWMD permit 15570 (the Surge / Graham Woods
matter, Alachua County), sequences 92 / 97 / 104, built from bounded
public-record excerpts and labeled demo wherever it appears. In that
seed, the 20 extracted RAI items for sequence 92 all stand as
unresolved gaps, and the fee receipt reconciles as `fee_only`
against all 20 — a receipt is evidence of payment, not an answer.
There is no Technical Staff Report for these sequences in the
December 2026 public portal corpus; absence claims are phrased
against the corpus actually read, never as proof a document does
not exist.

A corpus-scale scan behind the demo read 2,233 document texts and
extracted 395 RAI items from 75 RAI letters. That extraction is
heuristic, its confidence is judgment, and the counts are reported
as a scan result — not as a verified census.

The local build behind this page passes 258 automated tests. Demo
records must not be cited as live monitoring.

## Methods: verify before claim

- **Public and open sources only.** Florida ERP records are public
  records under Florida Chapter 119. Collection is passive and
  polite: robots.txt is checked before every fetch and disallowed
  paths are not fetched, the collector identifies itself, requests
  are paced per host, and blocked surfaces are documented, never
  circumvented.
- **Provenance on every product.** Source, retrieval date, and
  method travel with every record and every output. Revised
  documents surface as change events; corrections annotate and
  retired claims stay visible as retired.
- **Aggregates, not individuals.** Observatory outputs report counts
  and public permit records. Person-level detail is not an
  Observatory output.
- **Limits on the record.** Live collection is metadata-index only
  until a permitted full-text source exists, so classification of
  live-collected rows rests on index titles and comments. Full-text
  work runs on text lawfully in hand — public-record excerpts and
  customer-supplied files — and the record says which is which.

## Feature inventory — what is built, and its honest status

Everything below is stated as of December 14, 2026. "Built" means
the code exists and runs against the records described. The dated
map snapshot and supporting files are available for public viewing,
but this is not an open-data release. Demo, partial, login-walled,
and pending-verification labels are part of the claim, not footnotes.

| Feature | Status | What is public here |
| --- | --- | --- |
| District collectors (5 WMDs) | SJRWMD, SRWMD, NWFWMD integrated-verified, metadata-index only (document downloads robots-disallowed, never fetched). SFWMD partial: public ArcGIS permit metadata verified, permit-file documents login-walled and not collected. SWFWMD pending in-hours verification; no live collection yet. | Per-district status table and map choropleth above |
| RAI extraction | Built, heuristic (numbering and keyword patterns; no LLM extraction); discipline, requested deliverable, and deadline extracted per item, each linked to its source document, with a timeline view in the private dashboard and an extraction-quality report whose confidence is a judgment band, not a measured probability. Snapshot RAI items are demo data. | Aggregate counts by discipline, labeled demo |
| RAI reconciliation | Built: responses matched as `addresses`, `partially_addresses`, `does_not_address`, or `fee_only`; a fee receipt can never close an item. | Method summary; demo worked example above |
| RAI aging and deadlines | Built: age computed from source-document date; deadline tracked per item. In this snapshot, 20 open items (demo), median age 453 days (demo), and no deadlines recorded. | Aging figures on the map panel, labeled demo |
| Document change detection | Built: every document or index row SHA-256 fingerprinted with source and retrieval date; new and revised documents produce change events, never silent overwrites (210 change events recorded in this snapshot). Document classification is heuristic with a fee gate; title-only live rows that cannot be classified honestly stay unclassified. | Method summary; classification counts in the digest below |
| Change feed | Built: each snapshot diffs document fingerprints and RAI-item status against the previous snapshot (new / revised / removed documents, RAI status changes). The full change feed is not part of this public-view snapshot and remains unpublished. | Summary-level statement here |
| Consultant graph | Built as structured records: applicants, engineers, environmental consultants, and agents extracted with confidence (8 entities and 13 relationships in this snapshot, 7 flagged uncertain). Anything below threshold is flagged uncertain, never asserted. Person-level detail is not an Observatory output. | Aggregate-only description; no person-level data |
| Evidence and provenance trail | Built: source, retrieval date, and method travel with every record and output; corrections annotate and retired claims stay visible as retired. The 10 evidence claims in this snapshot are all at "extracted" status — none human-verified yet, and they are labeled that way. | Provenance notes adjacent to the map and tables |
| GeoJSON living layers | Permit boundaries, derived permit points, and district boundaries are live on the map above, from verified public GIS sources. Parcel, wetland, flood-zone, watershed, and land-use overlay layers exist only as demo placeholders and are excluded from the map until real layers replace them. | Map layers above; demo overlays withheld |
| STAC catalog | Built internally: a spatiotemporal asset catalog is generated per snapshot, with no published assets to link yet. Not included in this public-view snapshot; catalog assets remain unpublished. | Existence and status stated here |
| Intel digest | Built: a dated digest summarizes coverage, open RAI load by discipline, recent record changes, and collection health. | Summary-level figures below |
| Snapshots and publishing pipeline | Built: versioned, dated snapshots that are never overwritten (latest: December 14, 2026), with a publish step that regenerates layers, catalog, digest, and change feed, and a site-map export that produces the map data files above with demo polygons excluded. A watchlist names the tracked permits per district (the SWFWMD entry is disabled pending verification), and a scheduled daily monitor re-checks the SJRWMD watchlist. A private operations dashboard with per-permit timelines and report export exists for internal monitoring; it is not public and is not linked here. | Dated snapshot status on this page |
| Methods | Public sources only, robots.txt checked before every fetch, blocked surfaces documented and never circumvented. | Methods section above |
| Opportunity radar | Built, demo only: candidate opportunities are demo records with no live source wired; nothing is offered or sent from it. | Demo status stated here |
| Snapshot publication | The December 14, 2026 map and its supporting summary/GeoJSON files are publicly accessible for information and viewing. This is not an open-data release; redistribution or commercial use of the publisher-created derived product requires an individual license. | Map and supporting files above |

### Intel digest (summary level, snapshot of December 14, 2026)

- Permits tracked: 3, all SJRWMD; all 3 with verified coordinates
  from the district's public GIS. One mixed demo+live record, two
  live-only.
- Documents in the snapshot: 210 — 200 live-collected index rows
  and 10 demo documents, labeled demo.
- Open RAI load (demo): 20 items — operations & maintenance 8,
  wetlands/environmental 5, stormwater 4, legal/administrative 1,
  species/wildlife 1, water quality/nutrients 1. Median age 453
  days (demo); no deadlines recorded in this snapshot.
- Collection health: the most recent recorded monitor run
  (SJRWMD, recorded December 13, 2026) completed successfully,
  seeing 200 document-index rows. Blocked or failed sources are
  recorded as collection failures — absence of documents means
  "not collected," never "nothing happened."
- Classification honesty: of the 210 documents, 166 title-only
  live rows remain unclassified rather than guessed; the rest
  classify as plans (16), RAI letters (10), administrative (10),
  fee receipts (4), and other (4).
- Change feed: the latest snapshot diff against the previous
  snapshot recorded no new, revised, or removed documents and no
  RAI status changes.

## Data use and licensing

Public information access is granted to view the December 14, 2026
snapshot through this map and its supporting files. This is not an
open-data release.

Redistribution, rehosting, or commercial use of the publisher-created
derived product is not granted by default. Anyone seeking those uses
must contact the publisher for an individual, specific license. A
fee may apply; the decision and any fee are handled case by case.
Public availability of the files is not permission to redistribute
or commercially reuse the derived product.

This publisher licensing position applies to the publisher-created
selection, compilation, organization, annotations, and derived
fields. It does not claim ownership of or restrict upstream
SJRWMD/SWFWMD public-record geometry. Preserve the originating
agency attribution and quality notices when viewing or referencing
that source material.

All map geometry remains screening-grade. It is not a survey, legal
boundary, or boundary determination. The professional-practice
limitations and source-specific quality notices elsewhere on this
page continue to apply.

## Roadmap

- **Now:** five-district integration with honestly dated status,
  methods and data-sources documentation, demo seed labeled demo.
- **Before any broader dataset or expanded product release:** a
  permitted full-text source for document bodies and real
  parcel/wetland/watershed overlay layers in place of demo
  placeholders. Any expanded release must preserve the data-use
  boundary stated above.
- **Then:** scheduled collection with visible health reporting
  (including failures), and Volusia County coverage as the proving
  ground.

## Talk to us

Questions about the Observatory, permit-record intelligence for a
project you are tracking, or a watershed you are watching:
[start with the project inquiry](/computing/inquiry/) or read about
[ZQM Computing's GIS services](/computing/). ZQM is the portfolio
name of Alex Zelenski, GISP — the work is his, individually.
