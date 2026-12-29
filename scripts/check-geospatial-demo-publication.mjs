#!/usr/bin/env node
// Fail closed while real parcel/park demonstration data lacks operation-specific publication clearance.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const geoJsonFiles = [
  "computing/demonstrators/parcel-screening/parcel_screening.geojson",
  "computing/demonstrators/parcel-screening/parcel_screening_wgs84.geojson",
  "computing/demonstrators/parcel-web-map/parcels.geojson"
];
const withheld = {
  publication_status: "withheld_pending_review",
  publication_authorized: false
};
const csvHeader = "id,name,category,status,lat,lon,description,source";
const forbidden = [
  "730901000W14", "731500000044", "731503000001",
  "731510000006", "732101000080", "732200000042",
  "27th Avenue Park", "Turnbull Street Park", "VC28",
  "3701 S Atlantic Av", "29.0089", "45 real public parks",
  "45 park and beach-access points", "var PARCELS", "embedded-csv",
  "12/12 overlap checks", "6 = 6 + 0", "8 = 2 accepted + 6 rejected",
  "83.83%", "99.17%", "93.14%", "46.45%",
  "six real Volusia County parcels", "six-parcel Turnbull Bay sample",
  "Turnbull Bay sample", "computed QA report", "Real-parcel figure preview"
];
const qaReportForbiddenPatterns = [
  /\b\d[\d,]*(?:\.\d+)?\s*m(?:2|²)\b/i,
  /\b\d+(?:\.\d+)?\s*%/,
  /\bEPSG\s*:\s*\d+/i,
  /\b(?:geometry validity|overlap accounting|source freshness)\b/i,
  /\b(?:PASS|FLAG)\b/
];

function read(file, failures) {
  try { return fs.readFileSync(file, "utf8"); }
  catch (error) { failures.push(file + ": missing or unreadable (" + error.message + ")"); return null; }
}

function checkGeoJson(file, failures) {
  const raw = read(file, failures);
  if (raw === null) return;
  let value;
  try { value = JSON.parse(raw); }
  catch (error) { failures.push(file + ": invalid JSON (" + error.message + ")"); return; }
  if (value.type !== "FeatureCollection" || !Array.isArray(value.features) || value.features.length !== 0) {
    failures.push(file + ": public GeoJSON must be an empty FeatureCollection while publication is withheld");
  }
  if (value.metadata?.publication_status !== withheld.publication_status ||
      value.metadata?.publication_authorized !== withheld.publication_authorized) {
    failures.push(file + ": explicit withheld publication metadata is required");
  }
}

function checkCsv(file, failures) {
  const raw = read(file, failures);
  if (raw === null) return;
  const rows = raw.trim().split(/\r?\n/).filter(Boolean);
  if (rows.length !== 1 || rows[0] !== csvHeader) {
    failures.push(file + ": park dataset must remain header-only pending source-rights review");
  }
}

function checkText(file, failures) {
  const raw = read(file, failures);
  if (raw === null) return;
  const lower = raw.toLowerCase();
  for (const token of forbidden) {
    if (lower.includes(token.toLowerCase())) failures.push(file + ": contains withheld real-world feature reference");
  }
}

function checkNoFeaturePayload(file, failures) {
  const raw = read(file, failures);
  if (raw === null) return;
  const patterns = [
    /\\bL\\.(?:marker|circle|circleMarker|geoJSON|polyline|polygon)\\s*\\(/i,
    /\\b(?:maplibregl|mapboxgl)\\.GeoJSONSource\\b/i,
    /\\btype\\s*:\\s*["']FeatureCollection["']/i,
    /\\b(?:features|coordinates)\\s*:\\s*\\[/i,
    /data:text\\/csv/i,
    /\\b(?:Papa\\.parse|CSV_DATA|PROJECTS_DATA)\\b/i
  ];
  if (patterns.some(pattern => pattern.test(raw))) {
    failures.push(file + ": embedded geospatial feature or CSV payload is prohibited while publication is withheld");
  }
}

export function checkPublication(root) {
  const failures = [];
  const staticRoot = path.join(root, "static");
  const publicRoot = path.join(root, "public");
  for (const base of [staticRoot, publicRoot]) {
    if (!fs.existsSync(base)) continue;
    for (const relative of geoJsonFiles) checkGeoJson(path.join(base, relative), failures);
    checkCsv(path.join(base, "computing/demonstrators/project-map/projects.csv"), failures);
    const qaReport = path.join(base, "computing/demonstrators/qa-report/qa_report.html");
    checkText(qaReport, failures);
    const qaReportHtml = read(qaReport, failures);
    if (qaReportHtml !== null &&
        (!qaReportHtml.includes('data-publication-status="withheld_pending_review"') ||
         !qaReportHtml.includes('data-publication-authorized="false"'))) {
      failures.push(qaReport + ": explicit withheld publication status and authorization=false are required");
    }
    if (qaReportHtml !== null &&
        qaReportForbiddenPatterns.some(pattern => pattern.test(qaReportHtml))) {
      failures.push(qaReport + ": parcel-level QA metrics, CRS assertions, or result verdicts must not be published");
    }
    const qaReportScript = path.join(base, "computing/demonstrators/qa-report/qa_report.py");
    if (fs.existsSync(qaReportScript)) failures.push(qaReportScript + ": real-data QA script must not be published");
    for (const relative of [
      "computing/demonstrators/parcel-web-map/app.js",
      "computing/demonstrators/parcel-web-map/index.html",
      "computing/demonstrators/project-map/app.js",
      "computing/demonstrators/project-map/index.html"
    ]) checkText(path.join(base, relative), failures);
    for (const relative of [
      "computing/demonstrators/parcel-web-map/app.js",
      "computing/demonstrators/parcel-web-map/index.html",
      "computing/demonstrators/project-map/app.js",
      "computing/demonstrators/project-map/index.html"
    ]) checkNoFeaturePayload(path.join(base, relative), failures);
    const gpkg = path.join(base, "computing/demonstrators/parcel-screening/parcel_screening.gpkg");
    if (fs.existsSync(gpkg)) failures.push(gpkg + ": real parcel GeoPackage must not be published pending rights review");
  }
  for (const relative of [
    "content/computing/_index.md",
    "content/computing/services/environmental-screening.md",
    "content/computing/services/web-gis.md",
    "content/computing/services/gis-automation.md",
    "content/computing/gis-consulting-new-smyrna-beach.md",
    "content/computing/alex-zelenski.md"
  ]) checkText(path.join(root, relative), failures);
  for (const relative of [
    "computing/index.html",
    "computing/services/environmental-screening/index.html",
    "computing/services/web-gis/index.html",
    "computing/services/gis-automation/index.html",
    "computing/gis-consulting-new-smyrna-beach/index.html",
    "computing/alex-zelenski/index.html"
  ]) checkText(path.join(publicRoot, relative), failures);
  return failures;
}

function writeFixture(root) {
  const dirs = [
    "static/computing/demonstrators/parcel-screening",
    "static/computing/demonstrators/parcel-web-map",
    "static/computing/demonstrators/project-map",
    "static/computing/demonstrators/qa-report",
    "public/computing/demonstrators/parcel-screening",
    "public/computing/demonstrators/parcel-web-map",
    "public/computing/demonstrators/project-map",
    "public/computing/demonstrators/qa-report",
    "content/computing/services",
    "content/computing"
  ];
  for (const dir of dirs) fs.mkdirSync(path.join(root, dir), { recursive: true });
  const collection = { type: "FeatureCollection", features: [], metadata: withheld };
  for (const base of ["static", "public"]) {
    for (const relative of geoJsonFiles) {
      const file = path.join(root, base, relative);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(collection));
    }
    fs.writeFileSync(path.join(root, base, "computing/demonstrators/project-map/projects.csv"), csvHeader + "\n");
    for (const relative of [
      "computing/demonstrators/parcel-web-map/app.js",
      "computing/demonstrators/parcel-web-map/index.html",
      "computing/demonstrators/project-map/app.js",
      "computing/demonstrators/project-map/index.html"
    ]) fs.writeFileSync(path.join(root, base, relative), "Source-derived features are withheld pending review.");
    fs.writeFileSync(
      path.join(root, base, "computing/demonstrators/qa-report/qa_report.html"),
      '<main data-publication-status="withheld_pending_review" data-publication-authorized="false">Report withheld.</main>'
    );
  }
  for (const relative of [
    "content/computing/_index.md",
    "content/computing/services/environmental-screening.md",
    "content/computing/services/web-gis.md",
    "content/computing/services/gis-automation.md",
    "content/computing/gis-consulting-new-smyrna-beach.md",
    "content/computing/alex-zelenski.md"
  ]) fs.writeFileSync(path.join(root, relative), "Public geospatial demonstration data is withheld pending review.");
  for (const relative of [
    "computing/index.html",
    "computing/services/environmental-screening/index.html",
    "computing/services/web-gis/index.html",
    "computing/services/gis-automation/index.html",
    "computing/gis-consulting-new-smyrna-beach/index.html",
    "computing/alex-zelenski/index.html"
  ]) {
    const file = path.join(root, "public", relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "Public geospatial demonstration data is withheld pending review.");
  }
}

function selfTest() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "zqm-geospatial-publication-"));
  try {
    writeFixture(root);
    assert.deepEqual(checkPublication(root), []);
    const geo = path.join(root, "public", geoJsonFiles[0]);
    fs.writeFileSync(geo, JSON.stringify({ type: "FeatureCollection", features: [{ type: "Feature" }], metadata: withheld }));
    assert(checkPublication(root).some(x => x.includes("empty FeatureCollection")));
    const empty = { type: "FeatureCollection", features: [], metadata: withheld };
    fs.writeFileSync(geo, JSON.stringify(empty));
    const csv = path.join(root, "public/computing/demonstrators/project-map/projects.csv");
    fs.writeFileSync(csv, csvHeader + "\nVC28,Example Park,Park,Active,29.0,-80.9,Example,source\n");
    assert(checkPublication(root).some(x => x.includes("header-only")));
    fs.writeFileSync(csv, csvHeader + "\n");
    fs.writeFileSync(path.join(root, "static/computing/demonstrators/parcel-screening/parcel_screening.gpkg"), "binary");
    assert(checkPublication(root).some(x => x.includes("GeoPackage must not be published")));
    fs.rmSync(path.join(root, "static/computing/demonstrators/parcel-screening/parcel_screening.gpkg"));
    fs.writeFileSync(path.join(root, "content/computing/services/web-gis.md"), "45 real public parks");
    assert(checkPublication(root).some(x => x.includes("withheld real-world feature reference")));
    fs.writeFileSync(path.join(root, "content/computing/services/web-gis.md"), "Public geospatial demonstration data is withheld pending review.");
    const automationPage = path.join(root, "content/computing/services/gis-automation.md");
    fs.writeFileSync(automationPage, "12/12 overlap checks PASS");
    assert(checkPublication(root).some(x => x.includes("withheld real-world feature reference")));
    fs.writeFileSync(automationPage, "Synthetic workflow QA example.");
    const consultingPage = path.join(root, "content/computing/gis-consulting-new-smyrna-beach.md");
    fs.writeFileSync(consultingPage, "83.83% mapped wetland overlap");
    assert(checkPublication(root).some(x => x.includes("withheld real-world feature reference")));
    fs.writeFileSync(consultingPage, "Screenings use approved source data.");
    const profilePage = path.join(root, "content/computing/alex-zelenski.md");
    fs.writeFileSync(profilePage, "workflow QA sample computed on six real Volusia County parcels");
    assert(checkPublication(root).some(x => x.includes("withheld real-world feature reference")));
    fs.writeFileSync(profilePage, "Synthetic examples only.");
    const projectMapScript = path.join(root, "static/computing/demonstrators/project-map/app.js");
    fs.writeFileSync(projectMapScript, "L.marker([29.0, -81.0]).addTo(map);");
    assert(checkPublication(root).some(x => x.includes("embedded geospatial feature or CSV payload")));
    fs.writeFileSync(projectMapScript, "Basemap only; source-derived features are withheld.");
    const projectMapHtml = path.join(root, "static/computing/demonstrators/project-map/index.html");
    fs.writeFileSync(projectMapHtml, '<script>const rows = "data:text/csv,id,name";</script>');
    assert(checkPublication(root).some(x => x.includes("embedded geospatial feature or CSV payload")));
    fs.writeFileSync(projectMapHtml, "Basemap only; no feature payload.");
    const generatedAutomation = path.join(root, "public/computing/services/gis-automation/index.html");
    fs.writeFileSync(generatedAutomation, "12/12 overlap checks PASS");
    assert(checkPublication(root).some(x => x.includes("withheld real-world feature reference")));
    fs.writeFileSync(generatedAutomation, "Synthetic workflow QA example.");
    const qaReport = path.join(root, "static/computing/demonstrators/qa-report/qa_report.html");
    fs.writeFileSync(qaReport, '<main data-publication-status="withheld_pending_review" data-publication-authorized="false">730901000W14</main>');
    assert(checkPublication(root).some(x => x.includes("withheld real-world feature reference")));
    fs.writeFileSync(qaReport, '<main>Report withheld.</main>');
    assert(checkPublication(root).some(x => x.includes("explicit withheld publication status")));
    fs.writeFileSync(qaReport, '<main data-publication-status="withheld_pending_review" data-publication-authorized="false">23,633 m2; 81.84%; EPSG:32617; PASS</main>');
    assert(checkPublication(root).some(x => x.includes("parcel-level QA metrics")));
    fs.writeFileSync(qaReport, '<main data-publication-status="withheld_pending_review" data-publication-authorized="false">Report withheld.</main>');
    fs.writeFileSync(path.join(root, "public/computing/demonstrators/qa-report/qa_report.py"), "sensitive sample script");
    assert(checkPublication(root).some(x => x.includes("real-data QA script must not be published")));
    console.log("Geospatial public-publication gate negative tests passed.");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (process.argv.includes("--self-test")) selfTest();
  else {
    const root = path.resolve(process.argv[2] || ".");
    const failures = checkPublication(root);
    if (failures.length) {
      for (const failure of failures) console.error("::error::" + failure);
      process.exitCode = 1;
    } else console.log("Geospatial public-publication gate passed.");
  }
}
