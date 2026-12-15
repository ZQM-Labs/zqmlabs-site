#!/usr/bin/env node
// Fail closed if the public Observatory snapshot stops being explicitly withheld.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const requiredCollections = [
  "permits.geojson",
  "permit-points.geojson",
  "districts.geojson"
];
const forbiddenPublicText = [
  "SJRWMD-15570",
  "UF Surge Area Flooding",
  "Graham Stormwater Improvements",
  "UF 705 Housing Development",
  "15570"
];

function readJson(file, failures) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    failures.push(file + ": invalid or unreadable JSON (" + error.message + ")");
    return null;
  }
}

function inspectDataDirectory(directory, label, failures) {
  const summary = readJson(path.join(directory, "summary.json"), failures);
  for (const name of requiredCollections) {
    const file = path.join(directory, name);
    const collection = readJson(file, failures);
    if (collection && (collection.type !== "FeatureCollection" ||
        !Array.isArray(collection.features) || collection.features.length !== 0)) {
      failures.push(label + "/" + name + ": public collection must be an empty FeatureCollection");
    }
  }
  if (!summary) return;
  if (summary.publication_status !== "withheld_pending_review") {
    failures.push(label + "/summary.json: publication_status must remain withheld_pending_review");
  }
  if (summary.publication_authorized !== false) {
    failures.push(label + "/summary.json: publication_authorized must be false");
  }
  if (!/zero features[\s\S]*does not mean zero permits[\s\S]*zero activity[\s\S]*complete coverage/i.test(summary.note || "")) {
    failures.push(label + "/summary.json: required zero-data interpretation warning is missing");
  }
  const hasNonZeroCount = value => {
    if (typeof value === "number") return value !== 0;
    if (Array.isArray(value)) return value.some(hasNonZeroCount);
    if (value && typeof value === "object") return Object.values(value).some(hasNonZeroCount);
    return false;
  };
  if (!summary.stats || hasNonZeroCount(summary.stats)) {
    failures.push(label + "/summary.json: published snapshot counts must remain zero");
  }
  if (!Array.isArray(summary.districts) || summary.districts.length !== 0) {
    failures.push(label + "/summary.json: district records must remain withheld");
  }
}

function inspectText(file, label, failures) {
  let content;
  try {
    content = fs.readFileSync(file, "utf8");
  } catch (error) {
    failures.push(label + ": missing or unreadable (" + error.message + ")");
    return;
  }
  for (const token of forbiddenPublicText) {
    if (content.toLowerCase().includes(token.toLowerCase())) {
      failures.push(label + ": contains withheld permit reference " + token);
    }
  }
  return content;
}

function inspectApp(file, label, failures) {
  const content = inspectText(file, label, failures);
  if (!content) return;
  if (/\/observatory\/data\//i.test(content) ||
      /\bfetch\s*\(/i.test(content) ||
      /\bXMLHttpRequest\b/i.test(content)) {
    failures.push(label + ": public map shell must not retrieve Observatory data");
  }
}

export function checkSnapshot(root) {
  const failures = [];
  const source = path.join(root, "static", "observatory");
  const built = path.join(root, "public", "observatory");
  inspectDataDirectory(path.join(source, "data"), "static/observatory/data", failures);
  inspectDataDirectory(path.join(built, "data"), "public/observatory/data", failures);
  inspectApp(path.join(source, "app.js"), "static/observatory/app.js", failures);
  inspectApp(path.join(built, "app.js"), "public/observatory/app.js", failures);
  inspectText(path.join(built, "index.html"), "public/observatory/index.html", failures);
  inspectText(path.join(root, "content", "observatory.md"), "content/observatory.md", failures);
  return failures;
}

function writeFixture(root) {
  const source = path.join(root, "static", "observatory");
  const built = path.join(root, "public", "observatory");
  for (const directory of [source, built, path.join(source, "data"), path.join(built, "data"), path.join(root, "content")]) {
    fs.mkdirSync(directory, { recursive: true });
  }
  const summary = {
    publication_status: "withheld_pending_review",
    publication_authorized: false,
    note: "Zero features does not mean zero permits, zero activity, or complete coverage.",
    stats: { permits_total: 0, documents_total: 0, geo_features_total: 0 },
    districts: []
  };
  const empty = { type: "FeatureCollection", features: [] };
  for (const directory of [path.join(source, "data"), path.join(built, "data")]) {
    fs.writeFileSync(path.join(directory, "summary.json"), JSON.stringify(summary));
    for (const name of requiredCollections) fs.writeFileSync(path.join(directory, name), JSON.stringify(empty));
  }
  for (const directory of [source, built]) {
    fs.writeFileSync(path.join(directory, "app.js"), "/* basemap-only shell */");
  }
  fs.writeFileSync(path.join(built, "index.html"), "<html><body>Withheld pending review. Zero features do not imply zero activity.</body></html>");
  fs.writeFileSync(path.join(root, "content", "observatory.md"), "The Observatory public demonstration.");
}

function selfTest() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "zqm-observatory-gate-"));
  try {
    writeFixture(root);
    assert.deepEqual(checkSnapshot(root), [], "valid withheld snapshot should pass");

    const publicPermits = path.join(root, "public", "observatory", "data", "permits.geojson");
    fs.writeFileSync(publicPermits, JSON.stringify({ type: "FeatureCollection", features: [{ type: "Feature" }] }));
    assert(checkSnapshot(root).some(failure => failure.includes("must be an empty FeatureCollection")));
    fs.writeFileSync(publicPermits, JSON.stringify({ type: "FeatureCollection", features: [] }));

    const summaryPath = path.join(root, "static", "observatory", "data", "summary.json");
    const summary = JSON.parse(fs.readFileSync(summaryPath, "utf8"));
    summary.publication_authorized = true;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));
    assert(checkSnapshot(root).some(failure => failure.includes("publication_authorized must be false")));
    summary.publication_authorized = false;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));

    // Nested aggregate counters must be checked recursively, not just at the top level.
    summary.stats.rai = { open: 0 };
    summary.stats.rai.open = 1;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));
    assert(checkSnapshot(root).some(failure => failure.includes("published snapshot counts must remain zero")));
    summary.stats.rai.open = 0;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));

    // Missing district metadata is not a valid withheld snapshot.
    delete summary.districts;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));
    assert(checkSnapshot(root).some(failure => failure.includes("district records must remain withheld")));
    summary.districts = [];
    fs.writeFileSync(summaryPath, JSON.stringify(summary));

    const appPath = path.join(root, "public", "observatory", "app.js");
    fs.writeFileSync(appPath, 'fetch("/observatory/data/permits.geojson")');
    assert(checkSnapshot(root).some(failure => failure.includes("must not retrieve Observatory data")));
    fs.writeFileSync(appPath, "/* basemap-only shell */");

    const contentPath = path.join(root, "content", "observatory.md");
    fs.writeFileSync(contentPath, "Previously published SJRWMD-15570-92 record.");
    assert(checkSnapshot(root).some(failure => failure.includes("contains withheld permit reference")));
    console.log("Observatory public snapshot fail-closed regression tests passed.");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  if (process.argv.includes("--self-test")) selfTest();
  else {
    const root = path.resolve(process.argv[2] || ".");
    const failures = checkSnapshot(root);
    if (failures.length) {
      for (const failure of failures) console.error("::error::" + failure);
      process.exitCode = 1;
    } else {
      console.log("Observatory public snapshot gate passed: source and generated output remain withheld.");
    }
  }
}
