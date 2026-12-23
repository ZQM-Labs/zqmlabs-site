"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
const computing = fs.readFileSync(path.join(root, "public/computing/index.html"), "utf8");
const labs = fs.readFileSync(path.join(root, "public/labs/index.html"), "utf8");
function hasLink(document, route) {
  return document.includes('href="' + route + '"') || document.includes('href=' + route);
}

function assertBrandOrder(document) {
  const computingIndex = document.indexOf("id=computing-heading");
  const labsIndex = document.indexOf("id=labs-heading");
  assert.notEqual(computingIndex, -1, "Missing Computing heading");
  assert.notEqual(labsIndex, -1, "Missing Labs heading");
  assert.ok(computingIndex < labsIndex, "Computing service card must precede Labs card");
}

test("brand ordering guard rejects missing and reversed headings", () => {
  const computingHeading = "id=computing-heading";
  const labsHeading = "id=labs-heading";
  assert.throws(() => assertBrandOrder(labsHeading), /Missing Computing heading/);
  assert.throws(() => assertBrandOrder(computingHeading), /Missing Labs heading/);
  assert.throws(() => assertBrandOrder(labsHeading + computingHeading), /must precede/);
  assert.doesNotThrow(() => assertBrandOrder(computingHeading + labsHeading));
});

test("preview homepage gives each brand a route and keeps the direct Wisp demo", () => {
  const homeSource = fs.readFileSync(path.join(root, "content/_index.md"), "utf8");
  assert.match(homeSource, /A bounded GIS starting offer — \$500/);
  assert.doesNotMatch(homeSource, /\$125\/hr|\$1,000\/month|from \$250|from \$3,000|First Figure Set|First reply within one business day/i);

  for (const route of ["/computing/", "/labs/", "/games/hunt-for-wisps/play/?demo=1", "/games/", "/halloween/", "/tiers/"]) {
    assert.ok(hasLink(html, route), "Missing homepage link: " + route);
  }
  assert.ok(html.includes("ZQM Computing") && html.includes("ZQM Labs"));
  const mainIndex = html.indexOf("<main ");
  assert.notEqual(mainIndex, -1, "Missing main element");
  assertBrandOrder(html.slice(mainIndex));
});

test("Computing landing page is inquiry-only with non-certified screening limitations", () => {
  assert.match(computing, /<strong>not<\/strong> a certified survey/i);
  assert.match(computing, /GIS workflow automation/i);
  assert.match(computing, /Web GIS/i);
  assert.doesNotMatch(computing, /<form\b|checkout\.stripe\.com|buy\.stripe\.com/i);
  assert.ok(hasLink(computing, "/computing/inquiry/"));
  assert.match(computing, /"name":"ZQM Computing"/);
  assert.match(computing, /"url":"https:\/\/zqmlabs\.com\/computing\/"/);
});

test("games directory offers a direct Wisp demo alongside game details", () => {
  const games = fs.readFileSync(path.join(root, "public/games/index.html"), "utf8");
  assert.ok(hasLink(games, "/games/hunt-for-wisps/play/?demo=1"), "Games directory must link directly to the playable demo");
  assert.ok(hasLink(games, "/games/hunt-for-wisps/"), "Games directory must retain game details route");
});

test("Labs landing links directly to demo without claiming a booked event", () => {
  assert.ok(hasLink(labs, "/games/hunt-for-wisps/play/?demo=1"));
  assert.match(labs, /does not confirm host availability/i);
});

test("all three Computing services exist without activating forms or checkout", () => {
  const routes = ["environmental-screening", "gis-automation", "web-gis"];
  for (const name of routes) {
    const route = "/computing/services/" + name + "/";
    assert.ok(hasLink(computing, route), "Missing Computing service link: " + route);
    const output = path.join(root, "public/computing/services", name, "index.html");
    assert.ok(fs.existsSync(output), "Missing service page output: " + output);
    const page = fs.readFileSync(output, "utf8");
    assert.ok(page.includes("https://zqmlabs.com" + route), "Missing canonical on " + route);
    assert.match(page, /"name":"ZQM Computing"/);
    assert.doesNotMatch(page, /<form\b|checkout\.stripe\.com|buy\.stripe\.com/i);
    assert.ok(hasLink(page, "/computing/inquiry/"), "Missing scoped inquiry route on " + route);
  }
});

test("Computing inquiries remain brand-specific and noncommittal, with the brief form wired to the store", () => {
  const file = path.join(root, "public/computing/inquiry/index.html");
  assert.ok(fs.existsSync(file), "Computing inquiry route missing");
  const page = fs.readFileSync(file, "utf8");
  assert.match(page, /ZQM Computing/);
  assert.match(page, /mailto:zqmcomputing@gmail.com/);
  assert.match(page, /booking, order confirmation/i);
  // Brief form restored now that the briefs store exists (briefs collection
  // live on Node-3, POST /api/lantern/brief routed by the Worker). The form
  // submits in-page with no action attribute; email stays as the fallback.
  // Note: Hugo --minify strips attribute quotes, so match id with or
  // without quotes (built HTML renders <form id=brief-form>).
  assert.match(page, /<form\b[^>]*id="?brief-form"?/);
  assert.doesNotMatch(page, /<form\b[^>]*\baction\s*=/);
  assert.match(page, /brief-form\.js/);
  assert.match(page, /brief-form-status/);
  // Structured inquiries form: a second, separate form posting to
  // POST /api/inquiries, returning a reference number. Same no-action rule
  // (checked above for the whole page). The honeypot field is rendered
  // hidden; the hook ignores an empty value and silently drops a filled one.
  assert.match(page, /<form\b[^>]*id="?inquiry-form"?/);
  assert.match(page, /inquiry-form\.js/);
  assert.match(page, /inquiry-form-status/);
  assert.match(page, /id="?inquiry-website"?/);
  assert.doesNotMatch(page, /checkout\.stripe\.com|buy\.stripe\.com/i);
  assert.doesNotMatch(page, /First reply within one business day/i);
  assert.ok(hasLink(page, "/labs/"));
});

test("preview build includes no new paid game output", () => {
  for (const target of ["public/packs", "public/games/pumpkin-roll/play", "public/games/snowflake-secret/play"]) {
    assert.equal(fs.existsSync(path.join(root, target)), false, "Unreviewed artifact: " + target);
  }
});

test("shared footer remains brand-specific and hosted-games-only", () => {
  assert.match(computing, /ZQM Computing engineering resources/i);
  assert.match(computing, /GIS service inquiries are scoped individually/i);
  assert.doesNotMatch(computing, /ZQM Labs game resources|Party rentals \(tables/i);
  assert.match(labs, /ZQM Labs game resources/i);
  assert.match(labs, /hosted-game inquiries/i);
  assert.doesNotMatch(labs, /ZQM Computing engineering resources|Party rentals \(tables/i);
  assert.ok(hasLink(labs, "/computing/"));
  assert.ok(hasLink(computing, "/labs/"));
});

test("Computing navigation keeps pricing and booking in the separate game studio", () => {
  for (const route of ["computing", "computing/inquiry", "computing/services/environmental-screening", "computing/services/gis-automation", "computing/services/web-gis"]) {
    const page = fs.readFileSync(path.join(root, "public", route, "index.html"), "utf8");
    const navigation = [...page.matchAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/g)];
    assert.equal(navigation.length, 2, route + ": expected main and footer navigation");
    for (const [nav] of navigation) {
      const links = [...nav.matchAll(/\bhref=(?:"([^"]+)"|([^\s>]+))/g)].map(m => m[1] || m[2]);
      assert.ok(links.length > 0, route + ": navigation has no links");
      assert.ok(links.every(href => href.startsWith("/computing/") || href === "/labs/"),
        route + ": game navigation leaked into GIS inquiry path");
      assert.ok(hasLink(nav, "/computing/inquiry/"), route + ": missing project inquiry");
    }
  }
});
