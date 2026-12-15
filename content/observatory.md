---
title: "ZQM Observatory"
seo_title: "ZQM Observatory — Public Records, Mapped and Verifiable | ZQM Computing"
description: "The ZQM Observatory is a public-interest workspace for understanding land, water, permitting, and infrastructure through traceable evidence."
breadcrumb_title: "Observatory"
---

The ZQM Observatory is being developed as a shared workspace for
public-interest intelligence: land, water, permitting, environmental
change, and infrastructure context. Florida environmental and water
management is the first proving ground.

Its purpose is to make fragmented public information easier to
discover, compare, and understand while preserving source identity,
dates, uncertainty, and the distinction between source records and
derived analysis.

## Current public status

**This page is an interface demonstration, not a released permit
dataset or a live agency feed.** Source-derived permit and district
features have been removed from the public snapshot while source
rights, privacy, provenance, and publication permissions are
reviewed individually.

An empty map or zero public feature count must not be interpreted as
zero permits, no agency activity, or statewide completeness. No
source-derived permit geometries, permit points, applicant details,
document records, or RAI counts are published by this demonstration.

The basemap is contextual cartography only. It does not represent
permit locations, jurisdictional determinations, legal boundaries,
or an agency finding.

## Permit Intelligence

Permit Intelligence is a feature within the Observatory. Its
intended capabilities include:

- **Source-aware discovery:** identify the responsible authority,
  source system, native record identifiers, and available official
  references.
- **Evidence lineage:** preserve source timestamps, retrieval
  timestamps, collection method, source vintage, transformations,
  and known gaps.
- **Document and event organization:** relate applications,
  correspondence, agency actions, and dated changes without
  treating a heuristic match as an agency determination.
- **Environmental context:** support review of watersheds, wetlands,
  flood exposure, land cover, and other relevant spatial evidence.
- **Uncertainty and review:** distinguish verified source facts,
  derived observations, candidate anomalies, and analyst conclusions.

A derived observation is not a permit, violation, compliance
determination, or agency finding. Spatial overlap alone does not
establish that two records concern the same project or entity.

## Florida proving ground

The initial research focus is Florida's environmental permitting
and water-management ecosystem, with particular attention to
flooding, water quality, wetlands, watershed impacts, and
environmental degradation.

The longer-term objective is a measured inventory of relevant
authorities, source systems, record classes, and update mechanisms.
Coverage will be reported only where it has been independently
verified. A source being publicly discoverable does not by itself
authorize automated capture, retention, transformation, display, or
redistribution.

## Source and publication safeguards

Each source is assessed separately for access conditions, public
records status, exemptions, privacy, copyright, license terms,
commercial use, retention, and redistribution. Rights to inspect a
record are not automatically rights to republish its contents or
derived geometry.

Applicant-submitted plans, surveys, reports, and photographs may
carry third-party rights even when held by a public agency.
Restricted attachments remain linked to official sources rather
than mirrored without authorization. Sensitive personal information
and sensitive environmental locations require additional review.

## Demonstration map

The map below is intentionally an empty interface shell while
source-derived features are withheld. It demonstrates the map
workspace only; it does not indicate permit coverage or agency
activity.

<!-- markdownlint-disable MD033 -->
<link rel="stylesheet" href="/computing/demonstrators/parcel-web-map/vendor/maplibre-gl.css">

<div id="observatory-map" role="region" aria-label="Demonstration map shell; no permit or district features are published" style="height:480px;width:100%;max-width:100%;border:1px solid #888;"></div>

<p id="observatory-map-status" role="status">Loading demonstration map. Source-derived features are withheld pending review.</p>

<p>
<button type="button" id="obs-fit-florida">Fit to Florida</button>
</p>

<script src="/computing/demonstrators/parcel-web-map/vendor/maplibre-gl.js"></script>
<script src="/observatory/app.js?v=containment-20261215"></script>
<!-- markdownlint-enable MD033 -->

## Release criteria

Source-derived records will return to public views only after
source-specific rights approval, privacy and sensitive-location
review, verified provenance, data-quality checks, explicit
publication authorization, and a reproducible release review.

The Observatory is intended to improve access to evidence—not to
weaken source controls or imply authority it does not possess.
