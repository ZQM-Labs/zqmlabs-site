"use strict";
// Offline regression contract for the current paid-kit availability hold.
// Historical Stripe URLs and prices must not be presented as active offers.
// This test does not call Stripe or prove provider-side link status.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const root = path.resolve(__dirname, "..");
const file = name => fs.readFileSync(path.join(root, name), "utf8");
const tierSource = file("content/tiers.md");
const pricingSource = file("content/pricing.md");
const tierOutput = file("public/tiers/index.html");
const pricingOutput = file("public/pricing/index.html");

test("paid checkout remains unavailable and no active payment link is published", () => {
  assert.match(tierSource, /Paid kit checkout is currently unavailable/i);
  assert.match(pricingSource, /Paid kit checkout is currently unavailable/i);
  for (const source of [tierSource, pricingSource]) {
    assert.doesNotMatch(source, /buy\.stripe\.com/i);
    assert.doesNotMatch(source, /checkout is live|Buy (?:Family Night|Community|Office Team|Office Event)/i);
    assert.match(source, /historical reference|not active offers/i);
  }
  for (const output of [tierOutput, pricingOutput]) {
    assert.match(output, /Paid kit checkout is currently unavailable/i);
    assert.doesNotMatch(output, /buy\.stripe\.com/i);
    assert.doesNotMatch(output, /Your kit is usable as soon as checkout delivers it/i);
    assert.doesNotMatch(output, /"@type"\s*:\s*"(?:Product|Offer)"/i);
  }
});

test("previous reference amounts are clearly historical and the expired discount stays expired", () => {
  for (const source of [tierSource, pricingSource]) {
    assert.match(source, /Family Night.*\$49/i);
    assert.match(source, /Community.*\$199/i);
    assert.match(source, /Office Team.*\$349/i);
    assert.match(source, /Office Event.*\$499/i);
    assert.match(source, /not active offers|not active prices/i);
  }
  assert.match(tierSource, /FAMILY25/);
  assert.match(tierSource, /no longer valid|expired/i);
});

test("future event coordination is not represented as a confirmed booking", () => {
  for (const path of ["content/tiers.md", "content/pricing.md", "content/contact.md", "content/terms.md"]) {
    const source = file(path);
    assert.match(source, /zqmcomputing@gmail[.]com/i, path);
    assert.match(source, /Wisp%20Game%20Coordination/, path);
    assert.match(source, /confirm|confirmation/i, path);
  }
  assert.match(tierSource, /Required coordination for any future event/);
  assert.match(pricingSource, /Game coordination is required/);
  assert.match(tierOutput, /Required coordination for any future event/);
  assert.match(pricingOutput, /Game coordination is required/);
  assert.match(tierSource, /A prior payment link does not reserve a date/);
});

test("Hugo discovery artifacts are emitted and point to the canonical sitemap", () => {
  const robots = file("public/robots.txt");
  const sitemap = file("public/sitemap.xml");
  const llms = file("public/llms.txt");
  assert.match(robots, /Sitemap:\\s*https:\/\/zqmlabs[.]com\/sitemap[.]xml/i);
  assert.match(sitemap, /<urlset|<sitemapindex/i);
  assert.match(llms, /ZQM Computing/);
  assert.match(llms, /ZQM Labs/);
  assert.match(llms, /Paid kit checkout is currently unavailable/);
});

test("other buyer pages do not restore active paid-kit claims", () => {
  const pages = ["content/faq.md", "content/contact.md", "content/terms.md", "content/games/hunt-for-wisps.md", "content/compare/_index.md", "content/compare/scavenger-hunt-apps.md",
    "content/locations/new-smyrna-beach.md", "content/locations/daytona-beach.md",
    "content/locations/port-orange.md", "content/locations/deland.md", "content/locations/ormond-beach.md"];
  for (const path of pages) {
    const source = file(path);
    assert.doesNotMatch(source, /Purchases live|Paid kit checkout is open|checkout is live|available to buy|current published tier prices|paid kit options are listed|Book a kit/i, path);
  }
  const demo = file("content/games/hunt-for-wisps.md");
  assert.match(demo, /\/games\/hunt-for-wisps\/play\/\?demo=1/);
  const terms = file("content/terms.md");
  assert.match(terms, /If ZQM Labs cannot deliver an agreed paid order, a refund is available/);
  assert.match(terms, /Halloween 2026 access window has ended/);
});
