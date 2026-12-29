---
title: Shared public shell architecture contract
status: proposed
created: 2026-12-29
updated: 2026-12-29
scope: shared zqmlabs.com public shell
owner: shared stewardship; repository remains ZQM-Labs/zqmlabs-site
---

# Shared public shell architecture contract

**Status:** Proposed architecture specification for review. This document does not authorize a production deployment, DNS change, payment activation, data publication, repository transfer, Worker mutation, or production setting change.

**Target repository:** `ZQM-Labs/zqmlabs-site`  
**Target surface:** `https://zqmlabs.com/`  
**Delivery direction:** Hybrid — static public shell and content, edge delivery, isolated APIs where justified, and private local infrastructure for internal engineering only.  
**Specification baseline:** `ZQM-Labs/zqmlabs-site` main at `af5e7243bf67d632ec960aaee5a2c9429abf3019` (tree `af5e7243bf67d632ec960aaee5a2c9429abf3019`); Wiki baseline `ZQM-Computing/zqm-wiki` main at `b16824e15d740582c9d2671ef207f50267b30779`.

## 1. Executive decision

Retain one shared public root domain and two clearly separated brand experiences:

- **ZQM Computing**: B2B/B2G geospatial services, evidence-led technical work, and open-source engineering resources.
- **ZQM Labs**: consumer/community browser games, free demos, playtests, organizer resources, and products only when current availability and fulfillment are verified.
- **Shared shell**: brand chooser, common accessibility and design primitives, cross-brand navigation, and shared legal/contact discovery. It is not a third business line and must not blur either brand's offer.

Keep `ZQM-Labs/zqmlabs-site` as the canonical authored content/configuration repository for its existing explicitly approved content role. "Shared ownership" means shared architectural stewardship and required cross-brand review; it does **not** mean moving the repository, transferring ownership, or granting either brand unrestricted control over the other's content or data.

Preserve the currently documented hybrid source/deployment boundary until the actual publisher owner approves and verifies a replacement. This repository is not the production writer. No second Cloudflare Pages production writer may be introduced.

**Recommendation:** use static-first delivery for the shared shell and ordinary content. Add edge/API services only for specific user journeys with a documented data contract, threat model, owner, retention rule, and operational need. Keep Proxmox, Ceph, Ollama, private databases, internal research and client workflows outside the public runtime trust boundary.

## 2. Evidence baseline and confidence

### 2.1 Current repository facts

Inspected repository: `ZQM-Labs/zqmlabs-site`, public, MIT-licensed, default branch `main`, current reviewed commit `af5e7243bf67d632ec960aaee5a2c9429abf3019`.

Relevant source files inspected include:

- `AGENTS.md`, `README.md`, `CONTRIBUTING.md`, `hugo.toml`
- `content/_index.md`, `content/computing/_index.md`, `content/labs/_index.md`, `content/demo.md`, `content/tiers.md`, `content/contact.md`
- `layouts/index.html`, `layouts/_default/baseof.html`
- `static/_headers`, `static/_redirects`
- `.github/workflows/site-ci.yml`, `.github/workflows/ci.yml`, `.github/workflows/security-scan.yml`
- `scripts/check-public-artifact-boundary.mjs`, `scripts/inventory-public-artifact.cjs`
- `docs/DUAL_BRAND_ARCHITECTURE_PROPOSAL.md`, `docs/DUAL_BRAND_NONPLAYER_DECISION_REGISTER.md`, `docs/DUAL_BRAND_SOURCE_OWNERSHIP_MATRIX.md`, `docs/deployment-source-of-truth.md`, `docs/public-paid-pack-boundary.md`

Current source already contains a shared homepage, separate `/computing/` and `/labs/` routes, a global navigation menu, brand-aware page metadata, separate brand calls to action, public artifact checks, and a Hugo build. These are useful foundations, not proof of full live-site conformance.

### 2.2 Institutional constraints

The following private Wiki records were reviewed and are authoritative context for this proposal:

- `docs/architecture/dual-brand-estate-governance-standard-2026-12-29.md`
- `docs/architecture/agent-session-context-and-estate-operating-instructions-2026-12-29.md`
- `docs/architecture/dual-brand-repository-boundaries-and-deployment-exceptions-proposal-2026-12-29.md`
- `docs/architecture/labs-game-and-shared-site-dependency-map-2026-12-29.md`
- `docs/audits/portfolio/zqmlabs-dual-brand-live-conformance-audit-2026-12-29.md`
- `docs/audits/privacy/labs-player-data-and-organizer-privacy-audit-2026-12-29.md`
- `docs/audits/commerce/labs-commerce-and-fulfillment-conformance-audit-2026-12-29.md`
- `docs/audits/remediation/master-remediation-register.md`
- `docs/standards/geospatial-data-governance-and-professional-practice.md`
- Existing ADR-005 and ADR-006.

These records describe the current repository and publisher boundary as a shared-content exception, with a separate production composition/publisher authority. They recommend preserving repository placement and the single-writer model rather than moving repositories to achieve cosmetic symmetry. That is the recommended baseline here; it is not a new accepted ADR.

### 2.3 Open changes that overlap this contract

The following open site PRs were inspected and must be reconciled before implementation or publication:

- PR #211 — Labs paid-kit availability, pricing and SEO correction; draft. Its base SHA predates current main. Its stated intent is consistent with publisher-truth controls. Rebase and revalidate before integration.
- PR #210 — Computing offer/pricing claim alignment; draft. Its base SHA predates current main. Rebase and revalidate before integration.
- PR #208 — Observatory public snapshot containment; draft. Its base SHA predates current main. The source rights/containment and publisher pin dependency remain release blockers.
- PR #163 — Computing inquiry client/backend alignment; draft and based on an older source state. Do not enable or publish an inquiry API merely because its client is present.

This architecture specification does not supersede those PRs, merge them, or treat their proposed changes as already deployed.

## 3. Goals and non-goals

### Goals

1. Make the first-screen choice between Computing and Labs unambiguous.
2. Preserve established public URLs and distinguish route ownership.
3. Keep commercial claims aligned with verified availability, checkout and fulfillment state.
4. Keep the shared shell lightweight, accessible, static-first and resilient on mobile/cellular networks.
5. Keep public artifacts limited to approved, rights-cleared, privacy-reviewed files.
6. Preserve a single controlled production writer with immutable source references and rollback evidence.
7. Keep private infrastructure and internal projects outside public builds and browser trust boundaries.
8. Make future expansion possible without coupling game runtime, consulting inquiry, private data, or internal compute to the shared shell.

### Non-goals

- Replatforming the site, changing Hugo, transferring repositories, changing the public domain, or replacing the existing publisher.
- Implementing payment, customer accounts, player identity, analytics, CRM, or a general-purpose portal as part of the shell.
- Embedding Project Volusia, private geospatial services, internal model endpoints, or private administrative tools in the public application.
- Treating this specification as legal advice, survey authorization, a license grant, checkout approval, or production release approval.

## 4. Brand, route and navigation contract

### 4.1 Route ownership

| Route family | Owner | Purpose | Default publication rule |
|---|---|---|---|
| `/` | Shared shell | Neutral brand choice and orientation | Both brands receive clear, balanced entry points |
| `/computing/**` | Computing | GIS services, technical capabilities, evidence, inquiry | Computing approval for technical and commercial claims |
| `/labs/**` | Labs | Studio identity, games, demos, playtests and organizer resources | Labs approval for game, event and product claims |
| `/games/**`, `/demo/**`, `/halloween/**` | Labs | Existing game discovery, demo and historical edition routes | Preserve existing URLs and state labels |
| Shared legal/contact/about routes | Shared, with named content owner | Site-wide policies and contact discovery | Each policy identifies the responsible operator/data steward |
| `/observatory/**` and future technical product routes | Computing | Public product information only | Computing approval plus data-rights/publication gates |

Do not move or rename established routes as part of a navigation redesign. Any redirect or canonical change requires a route inventory, link audit, sitemap/canonical review, and publisher release approval.

### 4.2 Navigation recommendation

The current global menu has many links and exposes Labs-specific commercial/organizer navigation on Computing pages. Reduce the primary header to a small set of stable destinations:

- Home
- Computing
- Labs
- Games
- Try the demo

Use context-sensitive secondary navigation on Computing and Labs section pages. Put About, Community, Organizers, Pricing/Tiers, Contact, FAQ, Terms and Privacy in the appropriate section navigation or footer. Do not remove or redirect a route merely to simplify the menu.

On Computing pages, primary actions must remain Computing-specific. On Labs pages, primary actions must remain Labs-specific. The homepage may show both. A visitor must not encounter an unrelated commercial CTA simply because the shared layout is reused.

### 4.3 Gameplay isolation

The active game/player route is a separate interaction context, not a marketing page.

- Do not inject Computing service CTAs, Labs upsells, site-wide sales banners, cross-brand lead forms, or promotional popups into active gameplay.
- Preserve the player's own accessible navigation, exit/help affordances and clear return-to-site link where the player supports it.
- Do not load marketing analytics or third-party tracking into gameplay by default.
- Do not make gameplay dependent on the Hugo shell being hydrated or on a marketing API.
- Preserve offline/cache behavior and the current player-source provenance contract.
- A post-session, user-initiated return to the site may show brand navigation; no mid-session advertising.

## 5. Visual, content and accessibility contract

### 5.1 Design system

Use shared design tokens and accessible primitives for typography, spacing, focus states, links, buttons, content width, breakpoints and reduced motion. Preserve brand distinction through restrained color and illustration choices, not separate incompatible component systems.

- Computing uses a restrained technical/professional visual language.
- Labs uses a playful, story-led visual language.
- Shared-shell surfaces use neutral presentation and equal clarity for both choices.
- No design decision may reduce text contrast, keyboard visibility, touch target usability or content reflow.

Avoid introducing a JavaScript frontend framework solely for navigation or layout. Hugo templates and progressive enhancement are sufficient unless a measured requirement proves otherwise.

### 5.2 Accessibility

Target WCAG 2.1 AA as the minimum release acceptance baseline, including:

- Semantic landmarks and one clear page-level heading.
- Keyboard-operable navigation and controls, visible focus and skip link.
- Correct accessible names, labels, errors and status messages.
- Text alternatives for meaningful images; decorative imagery hidden from assistive technology.
- Sufficient contrast and no color-only meaning.
- Reflow/zoom without horizontal page-level scrolling at narrow widths.
- Reduced-motion support.
- Accessible map/game alternatives where a visual or location-dependent interaction is not usable.
- Manual keyboard and screen-reader spot checks in addition to automated scans.

A passing automated accessibility scan alone is not conformance evidence.

### 5.3 Content maturity and publisher truth

Every offer, feature and event must be labelled according to evidence:

- `demo`: a functioning demonstration; no implication of sale or field readiness.
- `prototype`: limited experimental functionality.
- `playtest`: a version under evaluation.
- `planned`: not currently available.
- `available`: only after owner approval and the exact user journey has been verified.
- `historical`: past edition or expired offer.
- `paused` / `unavailable`: not currently offered.

Never infer that a page, Stripe URL, product record, button, repository release or previous event proves that checkout is active or a kit can be fulfilled. Before a paid availability claim, require current payment configuration evidence, catalog/price correctness, end-to-end test-mode payment, entitlement creation, customer delivery, refunds/revocation, support ownership, privacy review and rollback/restore evidence. A payment link is not the complete fulfillment system.

The current source contains conflicting tiers-page statements about live checkout and the next edition not being on sale. The open draft PR #211 addresses this, but the PR is not merged and its base is behind current main. Until a fresh review resolves it, the architecture contract treats paid availability as **unverified / release-blocked**, not live.

## 6. Hybrid delivery and trust boundaries

### 6.1 Recommended deployment shape

| Layer | Recommended responsibility | Prohibited shortcut |
|---|---|---|
| Static site (Hugo) | Public pages, shared shell, approved assets, generated metadata and sitemap | No private data or privileged secrets in the static tree |
| CDN / Pages edge | TLS, cache, static delivery, headers and reviewed redirects | No second production writer or unreviewed native Git deployment |
| Edge Workers / API | Only explicitly approved, narrow public APIs (for example, a reviewed waitlist or player API) | No broad proxy, arbitrary origin routing or unauthenticated administrative API |
| Data services | Separate stores and schemas per purpose, least privilege, explicit retention | No shared Computing/Labs database or direct browser database credentials |
| Private local compute | Proxmox/Ollama and internal data processing for authorized staff workflows | No public route, browser fetch, CORS exception or client-side configuration exposing internal services |
| CI/build | Reproducible Hugo build, artifact inventory, source pins, negative tests and review gates | No assumption that a self-hosted runner label proves ephemeral isolation |

### 6.2 Static-first rule

Keep the public shell and ordinary content static. Introduce a Worker only when a user journey cannot be delivered safely and reliably with static content or a simple external destination.

For every Worker/API, specify:
- Business owner and operational owner.
- Exact route/method/schema.
- Authentication and authorization model.
- Origin allowlist and egress boundary.
- CORS policy, rate limits and abuse controls.
- Data classification, purpose, retention and deletion.
- Logging minimization and redaction.
- Error behavior, idempotency and retry semantics.
- Availability expectation and fallback behavior.
- Test fixtures and end-to-end release evidence.

The public site must never receive internal Proxmox addresses, Ollama URLs, database credentials, private service hostnames, runner identifiers, Cloudflare secrets or customer records.

### 6.3 Environment model

Use four explicit environments:

1. **Local development:** Hugo and local tests; fake/test data clearly labelled; no production secrets.
2. **CI:** pinned toolchain and dependencies, read-only permissions by default, isolated temporary outputs; no customer or production data.
3. **Preview/staging:** non-production hostname and data; protected access where needed; no real payment or customer notifications unless specifically approved for controlled tests.
4. **Production:** existing single publisher only, immutable source pins, reviewed artifact, explicit approval, release manifest, smoke tests and rollback evidence.

Hybrid does not mean that local inference or private compute is a production dependency. Local systems may support internal analysis and content preparation; the public site remains available if those systems are offline.

## 7. Public data, rights and provenance

The shared shell is not a data-rights authority. Every public data asset must pass source- and operation-specific review before it enters the generated artifact.

Required source manifest fields:
- Stable source ID, title, publisher and source URL.
- Retrieval timestamp, version/vintage and temporal extent.
- Rights status and evidence reference.
- Permitted operations: internal access, analysis, transformation, display, public release, commercial use and redistribution.
- Attribution/share-alike/notice obligations.
- CRS, datum, units, spatial extent and coordinate precision where relevant.
- Lineage, transformations, software versions and commit.
- Coverage denominator, gaps, uncertainty and known limitations.
- Privacy classification and field-level filtering disposition.
- Reviewer, review date and expiry/re-review trigger.

Apply 17 U.S.C. § 105 only to qualifying U.S. Government works; do not treat federal hosting as blanket clearance. Assess Florida Chapter 119 records and § 119.071 exemptions at record/field level. Apply the federal Privacy Act where its federal agency system-of-records scope is actually implicated. Public-record access is not automatically redistribution permission.

**Known publication blockers from the institutional audit:**

1. Observatory static data includes an explicit `UNDECIDED` rights state and "do not redistribute as open data" warning. Site PR #208 proposes containment but is still a draft; the publisher pin/deployment dependency is separate. These assets must remain blocked from public release until rights are resolved or the data is withheld.
2. Public Computing parcel screening artifacts contain real parcel geometries and computed overlays, while the cited audit found incomplete source URL, effective date and operation-specific redistribution evidence. Keep the relevant files excluded or withheld until the evidence and release approval are complete.
3. A page-level disclaimer does not cure an underlying raw data file being present in the public output.
4. Synthetic data must be labelled at source, artifact, UI and documentation level and never represented as observed geography.

Extend the existing artifact scanner with rights/approval-manifest validation, forbidden internal project patterns, PII patterns, source-map/configuration checks, and explicit allowlist checks for data-bearing paths. Preserve the existing paid-pack, private-file, symlink and non-runtime player exclusions. Do not weaken current checks to make a build pass.

## 8. Privacy and security contract

### 8.1 Forms and browser data

- Collect only the minimum fields required for the stated inquiry or waitlist purpose.
- Do not request sensitive personal, health, financial, confidential client or protected public-record information through general public forms.
- Explain purpose, data recipient, retention and contact path before submission.
- Do not store inquiry content, identifiers or exact location in localStorage/sessionStorage by default.
- Prefer transient in-memory state for nonessential UI state.
- Use secure, same-origin or explicitly allowlisted submission paths; validate server-side.
- Prevent PII from appearing in URLs, analytics events, error telemetry, logs, public issues or build artifacts.
- Provide a retention/deletion process and a named data steward before enabling any collection endpoint.

### 8.2 Geolocation and game privacy

- Request browser location only when the user initiates a feature that requires it.
- Explain why location is needed before the permission prompt.
- Do not request background location or retain precise location beyond the immediate game operation unless a separately reviewed feature requires it.
- Avoid transmitting exact coordinates to analytics or shared marketing services.
- Use coarse or derived location only where sufficient, and disclose the actual behavior.
- Treat player-submitted progress, team names and client-side completion state as untrusted claims unless independently verified.
- Keep organizer/private kit data and answer keys outside the public site artifact.

### 8.3 Security headers and dependencies

Maintain a tested Content Security Policy and restrictive Permissions Policy. Avoid wildcard origins, broad frame allowances and unnecessary geolocation, camera, microphone or payment permissions. Validate every external script, map tile, API, image, frame and form destination against the exact route that needs it.

Use pinned GitHub Actions, least-privilege workflow permissions, dependency review, secret scanning, and artifact scanning. A self-hosted runner is a privileged trust boundary; verify its host isolation, lifecycle, network egress, workspace cleanup and fork-PR policy. Labels such as `self-hosted` or `ephemeral` are not proof of isolation.

## 9. Legal and professional guardrails

### Computing

Computing pages and outputs must remain within informational geospatial screening and documented service scope. Apply Florida Chapter 472 to the actual work and claims. Do not represent screening, routing, suitability analysis, parcel overlays or map measurements as a survey, legal boundary determination, engineering design, elevation certificate, signed/sealed work or regulatory approval. Show purpose, inputs, date, CRS, scale/resolution, uncertainty, coverage gaps and validation scope.

### Labs

Apply FTC Act § 5 and Florida Chapter 501 principles to availability, pricing, product, event and fulfillment representations. Do not advertise paid checkout, live hosting, event dates, support response times, multiplayer or fulfillment until each is current and verified.

Physical quests must require organizer review of venue permission, public access, route hazards, traffic exposure, accessible alternatives, sign placement and emergency/withdrawal instructions. Do not direct participants to trespass or enter restricted property; evaluate Florida Statutes § 810.09 and other applicable property/safety rules for the actual venue. Provide a safe no-location alternative where practical.

### Accessibility

WCAG 2.1 AA is a release target for shell/content surfaces; games and maps need equivalent task-completion alternatives and documented limitations. Venue accessibility is separate from website accessibility and requires event-specific review.

## 10. Resilience, performance and failure handling

- Static pages must render without client-side JavaScript for core navigation and reading.
- Design for narrow screens, slow cellular connections, intermittent connectivity and stale caches.
- Use immutable cache headers only for versioned assets; use short/revalidated caching for HTML and mutable manifests.
- Avoid cache rules that keep withdrawn or privacy-sensitive content available after a release correction.
- Worker/API writes must be idempotent where retries are possible; use request IDs or idempotency keys, bounded retry/backoff and explicit duplicate handling.
- Fail closed when an origin is missing, rights are unknown, a source manifest is invalid, a release pin is absent, or an approval record is expired.
- Provide graceful degradation for disabled APIs: keep static informational pages available and communicate that the optional feature is unavailable.
- Do not make public page rendering depend on Proxmox/Ollama availability.
- Set and test resource budgets for any local model-assisted build or authoring step; do not expose model endpoints publicly.
- Preserve offline game/player behavior independently from marketing site availability.

## 11. SEO, identity and content governance

- Maintain one canonical HTTPS origin and explicit canonical URL per page.
- Generate sitemap and robots rules from the approved publication set, not from every source file in the repository.
- Ensure page titles, descriptions, Open Graph and structured data match the route's actual brand owner.
- The shared homepage may describe both organizations; Computing pages must not inherit Labs product metadata, and Labs pages must not inherit professional-service claims.
- Keep structured data truthful; do not create Organization, Product, Event, Offer, Review or availability claims unsupported by current evidence.
- Maintain redirect tests for established routes and noindex rules for previews, drafts and internal-only pages.
- Keep internal research and docs/software hostnames unlinked until independently verified and approved for public access.
- Any content contribution must declare brand owner, route owner, maturity/availability state, evidence source and publication reviewer.

## 12. Acceptance criteria

A release candidate is acceptable only when all applicable criteria pass:

### Brand and route
- [ ] Homepage gives both brands distinct, balanced paths.
- [ ] Computing and Labs section routes have clear ownership and relevant CTAs.
- [ ] Existing high-value routes and legacy player paths preserve expected behavior.
- [ ] Active gameplay contains no cross-brand sales CTA or marketing tracker.
- [ ] No duplicated or competing production publisher exists.

### Content truth
- [ ] Demo, playtest, planned, historical, paused and available states are accurate.
- [ ] Paid-kit claims are blocked until current checkout and fulfillment evidence passes.
- [ ] Computing offer claims match the approved offer and inquiry workflow.
- [ ] No unverified event, availability, support or response-time promise is published.

### Rights, privacy and data
- [ ] Every public data-bearing artifact resolves to a reviewed rights/operation manifest.
- [ ] No `UNDECIDED`, `unverified` or rejected data asset is included in public output.
- [ ] Florida public-record exemptions and privacy filtering are documented where applicable.
- [ ] No paid pack, answer key, private organizer data, client data or internal research data is present.
- [ ] Public output inventory, source provenance and checksums are generated and reviewed.

### Security and resilience
- [ ] Public artifact scanner and negative tests pass.
- [ ] No secrets, private endpoints, local cache/config artifacts or source-only files leak into output.
- [ ] CSP, redirects, cache rules, CORS and Permissions Policy are tested.
- [ ] Forms/API have a reviewed schema, consent notice, data steward, retention and abuse controls.
- [ ] Cellular/offline and API-outage behavior is documented and tested.
- [ ] Runner isolation and production approvals are evidenced, not inferred from labels.

### Accessibility and SEO
- [ ] WCAG 2.1 AA checks include manual keyboard and assistive-technology review.
- [ ] Mobile reflow, focus, contrast, reduced motion and alternatives are verified.
- [ ] Canonicals, sitemap, robots, structured data and redirects match approved routes.

### Release and rollback
- [ ] Exact source commits and player commit are pinned.
- [ ] Composite build manifest records source refs, artifact digest and build toolchain.
- [ ] Existing single-writer release process is preserved.
- [ ] Exact production deployment and rollback are separately verified by the publisher owner.
- [ ] Post-release smoke checks cover apex, www, Computing, Labs, demo and critical game assets.

## 13. Phased implementation plan

| Phase | Work | Exit evidence |
|---|---|---|
| 0 — Baseline freeze | Reconcile current site main, open PRs, route inventory, publisher and player source contracts; capture exact live route/artifact state | Baseline report with immutable refs and unresolved findings |
| 1 — Publication containment | Resolve Observatory rights containment, parcel artifact rights/metadata, paid-kit claim mismatch and forbidden artifact paths | Public artifact negative tests and reviewed source-rights decisions |
| 2 — Shell/navigation | Simplify primary navigation, add context-aware section navigation, preserve route compatibility, isolate gameplay from marketing shell | Route/keyboard/mobile regression tests and reviewed rendered preview |
| 3 — Content and claim governance | Introduce page metadata for brand owner, maturity, availability evidence and reviewer; align existing content and open PRs | Automated claim checks and human-approved content inventory |
| 4 — Privacy/API boundary | Inventory all public forms and API calls; approve purpose, schema, consent, data steward, retention, CORS, rate limiting and idempotency before any activation | Threat model, data-flow map, privacy checklist and contract tests |
| 5 — Hybrid operations | Verify CI runner isolation; maintain static-first deployment; improve build provenance, caching, observability, failure handling and rollback evidence | Reproducible build and publisher-approved release manifest |
| 6 — Accessibility/SEO hardening | Manual WCAG review, screen-reader/keyboard test, responsive QA, canonical/sitemap/structured-data validation | Accessibility and SEO acceptance reports |
| 7 — Release candidate | Build from exact reviewed pins; compare route/artifact deltas; verify all blockers closed; obtain separate production authorization | Signed-off release candidate; no deployment implied |
| 8 — Institutional sync | Update Wiki standards, ADR/proposal status, dependency map, audit findings and remediation register; read back files and open Wiki PR | Verified Wiki PR linked to site spec/implementation commits |

## 14. Unresolved decisions and recommended defaults

| Decision | Current state | Recommendation | Approval gate |
|---|---|---|---|
| Shared stewardship model | Functional ownership agreed; named maintainers not recorded here | Two-brand review: Computing approves Computing claims; Labs approves Labs claims; shared-shell changes require both | Confirm accountable reviewers before implementation |
| Repository organization | `ZQM-Labs/zqmlabs-site` is current canonical authored source | Keep in ZQM-Labs; record shared-content exception; no transfer | New ADR only if changing ownership |
| Production publisher | Existing single-writer architecture documented externally | Preserve existing publisher; no native Pages writer or direct deploy from this repo | Publisher owner approval for every release |
| Public navigation | Current global menu is extensive | Five primary links plus contextual section navigation and footer | UX preview review |
| Computing sample data | Rights/metadata gaps recorded | Exclude affected artifacts until cleared; keep non-sensitive text explanations and approved synthetic fixtures | Data owner/legal review |
| Observatory | `UNDECIDED` source state and containment PR outstanding | Keep data withheld; no map/data exposure until cleared | Rights and privacy approval |
| Paid kits | Current evidence conflicts; PR #211 draft | Treat as unavailable/unverified; preserve free demo | Current end-to-end fulfillment evidence and owner approval |
| Forms and analytics | Multiple form/API paths exist; data-flow review incomplete | Keep existing approved contact path; no new form/analytics activation | Privacy/security review |
| Identity/accounts | Not required for public shell | No shared account system; no identity unless a specific product requires it | Separate product ADR |
| Local compute | Hybrid target, exact role undecided | Local Proxmox/Ollama for private internal work only; public site static/edge | Security/network review for any integration |
| Runtime framework | Hugo already used | Keep Hugo; add JavaScript only for progressive enhancement | Demonstrated need and measured benefit |
| www hostname | Wiki audit reports pending validation | Keep apex canonical; do not claim www healthy until live validation | DNS/Cloudflare owner verification |

## 15. Change-control and synchronization

This document is a specification, not implementation authorization for consequential external changes. The following remain separately gated: merges, production deployments, DNS/custom-domain changes, Pages settings, Worker routes/bindings, secrets, payment settings, customer-data mutation, repository transfers, runner configuration, and recurring paid services.

For each implementation PR:
1. Re-read current Wiki standards and this specification.
2. Record exact source and base commits.
3. Make a bounded change with focused tests.
4. Verify generated artifacts, not only source files.
5. Re-fetch modified files and compare the exact diff.
6. Update this specification if the approved architecture changes.
7. Prepare the institutional Wiki synchronization PR with exact implementation commit, evidence, checks run, checks skipped and remaining risks.

The Wiki is not a runtime dependency. Public repository documentation must not contain private institutional records, client data, private endpoints, credentials or internal operational details. The private Wiki may carry the fuller evidence and deployment topology.

---

**Review requested:** approve or amend the route contract, stewardship roles, navigation model, static-first hybrid boundary and release gates before implementation begins.
