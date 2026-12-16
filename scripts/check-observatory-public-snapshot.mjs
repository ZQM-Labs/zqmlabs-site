#!/usr/bin/env node
// Fail closed if any generated Observatory asset exposes withheld source data.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const requiredCollections = ["permits.geojson", "permit-points.geojson", "districts.geojson"];
const forbiddenPublicText = [
  "SJRWMD-15570", "UF Surge Area Flooding", "Graham Stormwater Improvements",
  "UF 705 Housing Development", "15570"
];
const forbiddenJsonKeys = new Set([
  "applicant", "applicant_name", "applicantname", "owner", "owner_name",
  "ownername", "property_owner", "permittee", "permittee_name",
  "contact", "contact_name", "contact_email", "email", "email_address",
  "phone", "phone_number", "telephone", "home_telephone", "address",
  "street_address", "mailing_address", "physical_address",
  "representative", "authorized_representative", "person_name",
  "agent", "engineer", "source_url", "document_text", "local_path",
  "latitude", "longitude", "lat", "lon"
]);
const forbiddenTextPatterns = [
  { label: "email address pattern", pattern: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i },
  { label: "phone number pattern", pattern: /\b(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}\b/ },
  { label: "street address pattern", pattern: /\b\d{1,6}\s+[A-Z][A-Za-z0-9.'#\-\s]{2,45}\b(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd|Court|Ct|Way|Trail|Highway|Hwy)\b/i }
];
const sensitiveJsonKeyPattern = /(?:^|_)(?:name|nm|email|e_mail|phone|telephone|tel|address|addr|applicant|owner|contact|permittee|representative|agent|engineer)(?:$|_)/i;
// Only the explicitly configured public site contact is exempt from generic email-pattern detection.
const allowedPublicContactEmails = new Set(["zqmcomputing@gmail.com"]);
const MAX_PUBLIC_FILE_BYTES = 5 * 1024 * 1024;

function readJson(file, failures) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) {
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

function inspectSensitiveText(content, label, failures) {
  const sanitized = [...allowedPublicContactEmails].reduce(
    (value, email) => value.replaceAll(email, ""),
    content
  );
  for (const item of forbiddenTextPatterns) {
    if (item.pattern.test(sanitized)) failures.push(label + ": contains " + item.label);
  }
}

function inspectText(file, label, failures) {
  let content;
  try { content = fs.readFileSync(file, "utf8"); }
  catch (error) {
    failures.push(label + ": missing or unreadable (" + error.message + ")");
    return;
  }
  for (const token of forbiddenPublicText) {
    if (content.toLowerCase().includes(token.toLowerCase())) {
      failures.push(label + ": contains withheld permit reference " + token);
    }
  }
  inspectSensitiveText(content, label, failures);
  return content;
}

function inspectJsonTree(value, label, failures, fileKind) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const child of value) inspectJsonTree(child, label, failures, fileKind);
    return;
  }
  if (fileKind === "geojson" && value.type === "FeatureCollection" &&
      (!Array.isArray(value.features) || value.features.length !== 0)) {
    failures.push(label + ": every published GeoJSON FeatureCollection must be empty pending review");
  }
  for (const [key, child] of Object.entries(value)) {
    const normalizedKey = key.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
    if (forbiddenJsonKeys.has(key.toLowerCase()) || sensitiveJsonKeyPattern.test(normalizedKey)) {
      failures.push(label + ": contains withheld field " + key);
    }
    if (key === "features" && Array.isArray(child) && child.length !== 0) {
      failures.push(label + ": non-empty feature arrays are prohibited pending review");
    }
    if (key === "districts" && Array.isArray(child) && child.length !== 0) {
      failures.push(label + ": district records are prohibited pending review");
    }
    inspectJsonTree(child, label, failures, fileKind);
  }
}

function scanPublicTree(root, failures) {
  if (!fs.existsSync(root)) {
    failures.push(root + ": generated Observatory directory is missing");
    return;
  }
  const visit = directory => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      const label = path.relative(root, file).split(path.sep).join("/");
      const stat = fs.lstatSync(file);
      if (stat.isSymbolicLink()) {
        failures.push(label + ": symlinks are prohibited in generated Observatory output");
        continue;
      }
      if (entry.isDirectory()) { visit(file); continue; }
      if (!entry.isFile()) {
        failures.push(label + ": unsupported filesystem entry in generated Observatory output");
        continue;
      }
      if (stat.size > MAX_PUBLIC_FILE_BYTES) {
        failures.push(label + ": exceeds the public artifact scan size limit");
        continue;
      }
      const buffer = fs.readFileSync(file);
      if (buffer.includes(0)) {
        failures.push(label + ": binary asset is not permitted in the withheld Observatory output");
        continue;
      }
      const content = buffer.toString("utf8");
      inspectSensitiveText(content, label, failures);
      for (const token of forbiddenPublicText) {
        if (content.toLowerCase().includes(token.toLowerCase())) {
          failures.push(label + ": contains withheld permit reference " + token);
        }
      }
      if (/\.(?:json|geojson)$/i.test(file)) {
        try {
          const parsed = JSON.parse(content);
          inspectJsonTree(parsed, label, failures, /\.geojson$/i.test(file) ? "geojson" : "json");
        } catch (error) {
          failures.push(label + ": invalid JSON (" + error.message + ")");
        }
      }
    }
  };
  visit(root);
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
  scanPublicTree(built, failures);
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
  for (const directory of [source, built]) fs.writeFileSync(path.join(directory, "app.js"), "/* basemap-only shell */");
  fs.writeFileSync(path.join(built, "index.html"), "<html><body>Withheld pending review. Zero features do not imply zero activity.</body></html>");
  fs.writeFileSync(path.join(root, "content", "observatory.md"), "The Observatory public demonstration.");
}

function selfTest() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "zqm-observatory-gate-"));
  try {
    writeFixture(root);
    const publicIndex = path.join(root, "public", "observatory", "index.html");
    fs.writeFileSync(publicIndex, '<a href="mailto:zqmcomputing@gmail.com">Contact</a>');
    assert.deepEqual(checkSnapshot(root), [], "valid withheld snapshot and configured public contact should pass");

    const publicPermits = path.join(root, "public", "observatory", "data", "permits.geojson");
    fs.writeFileSync(publicPermits, JSON.stringify({ type: "FeatureCollection", features: [{ type: "Feature" }] }));
    assert(checkSnapshot(root).some(failure => failure.includes("empty FeatureCollection")));
    fs.writeFileSync(publicPermits, JSON.stringify({ type: "FeatureCollection", features: [] }));

    const summaryPath = path.join(root, "static", "observatory", "data", "summary.json");
    const summary = JSON.parse(fs.readFileSync(summaryPath, "utf8"));
    summary.publication_authorized = true;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));
    assert(checkSnapshot(root).some(failure => failure.includes("publication_authorized must be false")));
    summary.publication_authorized = false;
    summary.stats.rai = { open: 1 };
    fs.writeFileSync(summaryPath, JSON.stringify(summary));
    assert(checkSnapshot(root).some(failure => failure.includes("published snapshot counts must remain zero")));
    summary.stats.rai.open = 0;
    delete summary.districts;
    fs.writeFileSync(summaryPath, JSON.stringify(summary));
    assert(checkSnapshot(root).some(failure => failure.includes("district records must remain withheld")));
    summary.districts = [];
    fs.writeFileSync(summaryPath, JSON.stringify(summary));

    const appPath = path.join(root, "public", "observatory", "app.js");
    fs.writeFileSync(appPath, 'fetch("/observatory/data/permits.geojson")');
    assert(checkSnapshot(root).some(failure => failure.includes("must not retrieve Observatory data")));
    fs.writeFileSync(appPath, "/* basemap-only shell */");

    const nested = path.join(root, "public", "observatory", "assets", "hidden-records.geojson");
    fs.mkdirSync(path.dirname(nested), { recursive: true });
    fs.writeFileSync(nested, JSON.stringify({
      type: "FeatureCollection",
      features: [{ type: "Feature", properties: { applicant_name: "Sensitive" }, geometry: null }]
    }));
    const nestedFailures = checkSnapshot(root);
    assert(nestedFailures.some(failure => failure.includes("every published GeoJSON FeatureCollection must be empty")));
    assert(nestedFailures.some(failure => failure.includes("withheld field applicant_name")));
    fs.rmSync(path.dirname(nested), { recursive: true, force: true });

    const contact = path.join(root, "public", "observatory", "assets", "contact.json");
    fs.mkdirSync(path.dirname(contact), { recursive: true });
    fs.writeFileSync(contact, JSON.stringify({
      owner_name: "Sensitive",
      INSP_ENG_AD_NAME: "Sensitive",
      MAIL_ADDR: "123 Example Street",
      email: "person@example.com",
      phone: "555-555-0100",
      address: "123 Example Street"
    }));
    const contactFailures = checkSnapshot(root);
    assert(contactFailures.some(failure => failure.includes("withheld field owner_name")));
    assert(contactFailures.some(failure => failure.includes("withheld field INSP_ENG_AD_NAME")));
    assert(contactFailures.some(failure => failure.includes("withheld field MAIL_ADDR")));
    assert(contactFailures.some(failure => failure.includes("email address pattern")));
    assert(contactFailures.some(failure => failure.includes("phone number pattern")));
    assert(contactFailures.some(failure => failure.includes("street address pattern")));
    fs.rmSync(path.dirname(contact), { recursive: true, force: true });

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