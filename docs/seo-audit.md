# Public-site SEO audit and implementation

Date: 27 November 2026

## SEC-05 live verification — 7 December 2026

- The production origin and both private release audits passed all nine
  routes and 62 image references with zero core failures and zero missing
  assets. The live origin matched the combined release on title, description
  and Next assets across all nine routes. The original hero returned 200 and
  the optimizer returned 404.
- The rendered homepage has one WebSite entity:
  `Al Mawasim Decor & Curtains` (alternate name `Al Mawasim`),
  `https://almawasim.ae/#website`, with the existing store publisher.
  Open Graph site name and application name match. The legal business name
  and Abu Dhabi service area passed verification. Homepage title:
  `Curtains & Blinds Shop in Abu Dhabi | Al Mawasim`. The approved description
  about Abu Dhabi services and the MBZ City showroom rendered exactly.
- Live Chromium passed 28 viewport checks across nine pages, including home
  and Services at 320, 375, 390, 768, 1024, 1440 and 1920px. Header clearance,
  heading and subtitle visibility, text hit-testing and overflow passed.
  All eight Services anchors cleared the sticky header at 375 and 1440px.
  No page or hydration errors were captured. Home and Services screenshots
  at 375 and 1440px were captured using live assets.
- Empty unauthenticated upload requests (`/api/upload` and
  `/api/upload-drive`) and the private catalog lookup returned 401; the two
  retired Google OAuth endpoints returned 404. Each Linux release passed the
  8 upload and 39 CMS tests. Provider and conversion checks used mocks or
  interception; no production writes or messages were sent.

## SEC-02–04 authorization inventory and remediation

The former admin proxy protected page navigation only. The centralized
server-only guard now verifies the existing admin cookie, HS256 signature,
required JWT expiration and signed admin claim. It fails closed with an
absent JWT secret. CMS entry points check before calling Prisma, deleting files,
calling Drive or revalidating caches. Login/logout retain their existing
contract; an unauthorized action throws a generic error.

| Entry point | Operations and intended caller | Previous control → current control |
| --- | --- | --- |
| [Home actions](../src/actions/home.ts) | CMS: `getHomeSettings` (initialize), `updateHomeSettings`, `getClientLogos`, `addClientLogo`, `deleteClientLogo` | Admin UI/proxy only; initializer was also used publicly → signed admin per action |
| [About actions](../src/actions/about.ts) | CMS: `getAboutSettings` (initialize), `updateAboutSettings` | Admin UI/proxy only; initializer was also used publicly → signed admin per action |
| [Contact actions](../src/actions/contact.ts) | CMS: `getContactSettings` (initialize), `updateContactSettings` (public-facing business info); visitors: `sendContactEmail`, `sendQuoteEmail` | No independent CMS check → signed admin for settings only; enquiries remain public |
| [Services actions](../src/actions/services.ts) | CMS: `createService`, `updateService`, `deleteService`, `addSubCard`, `deleteSubCard` | Admin UI/proxy only → signed admin per action |
| [Gallery actions](../src/actions/gallery.ts) | CMS: `createGalleryImage`, `updateGalleryImage`, `deleteGalleryImage`, `moveImageUp`, `moveImageDown`, `fixImageOrdering` | Admin UI/proxy only → signed admin per action |
| [Project actions](../src/actions/projects.ts) | CMS: `createProject`, `updateProject`, `deleteProject`, `moveProjectUp`, `moveProjectDown` | Admin UI/proxy only → signed admin per action |
| [Sector actions](../src/actions/sectors.ts) | CMS: `createSector`, `updateSector`, `deleteSector`, `moveSectorUp`, `moveSectorDown` | Admin UI/proxy only → signed admin per action |
| [Catalog actions](../src/actions/catalogs.ts) | CMS: `createCatalog`, `moveCatalog`, `updateCatalog`, `deleteCatalog` | Admin UI/proxy only → signed admin per action; Drive deletion additionally requires a PDF in the configured folder |
| Local deletion and cache invalidation | Internal to CMS operations; upload-directory path constraints still apply | Previously reachable via unguarded callers → behind the corresponding action guard |
| [Catalog lookup](../src/app/api/catalog-data/route.ts) | CMS edit lookup; includes unpublished rows | Unauthenticated → signed admin with 401/403. Public catalog still reads active records separately |
| [Upload](../src/app/api/upload/route.ts), [Drive upload](../src/app/api/upload-drive/route.ts) | CMS-only image and PDF writes | SEC-01 retained: signed admin and same-origin request before multipart processing |
| [Login/logout](../src/actions/auth.ts), [proxy](../src/proxy.ts) | Administrator login, cookie deletion, admin navigation | Existing credentials and cookie contract retained; proxy also uses shared claim verification |
| [OAuth bootstrap](../src/app/api/google/auth/route.ts), [callback](../src/app/api/google/callback/route.ts) | Old credential provisioning, not used by CMS upload/delete | Public, no state, callback logged tokens → permanently retired in the application (404, no redirect/exchange/logging) |
| [Setup](../src/app/api/setup/route.ts) | Retired account initialization | Existing 404 unchanged |
| [Public settings](../src/lib/public-settings.ts), public catalog/services/assets, hero image handler, robots/sitemap | Visitors and crawlers | Public reads remain public; settings now use read-only queries and schema defaults without creating rows |

Public enquiry processing still escapes email HTML and uses its existing
in-memory cooldown. That cooldown is not shared across workers and does not
replace ingress abuse controls; input/rate-limit hardening is separate.
Application-controlled SMTP, Drive and file cleanup errors now log only generic
messages. The OAuth token logging path was removed, not moved.

### Security regression matrix

- All 34 CMS operations: missing, malformed, expired, tampered and signed
  non-admin sessions and absent secret fail with no database, filesystem,
  Drive or cache effects. Valid admin calls reached their expected mocked
  database operations and cache invalidations. CMS catalog lookup additionally
  passed route 401/403 and authenticated response checks.
- Public settings fallbacks are read-only. Public contact and quote actions
  passed with mocked SMTP; the simulated provider failure exposed no details.
  Drive deletion passed same-folder and outside-folder tests with mocked Drive.
- Both retired OAuth endpoints return 404 and no-store for anonymous,
  invalid, non-admin and valid admin callers, including missing, mismatched and
  repeated callback state/code inputs. Neither provider calls nor logging nor
  redirects occur. State expiry/session matching, a successful exchange and
  exchange-error handling are inapplicable: no application OAuth flow remains.
- `node --test scripts/test-cms-security.mjs`: 39 passed;
  `node --test scripts/test-upload-security.mjs`: 8 passed.
- A browser signed in with a synthetic administrator, uploaded an isolated PNG
  and created a CMS project. The write and exact PNG bytes were verified against
  disposable PostgreSQL and storage. The database used a schema-only snapshot,
  not production data or migrations. The authenticated edit lookup, OAuth 404,
  logout and post-logout lookup denial passed. Google and SMTP were mocked for
  provider flows; no live credentials were used.
- Standalone TypeScript, targeted ESLint, production build and
  `git diff --check` passed. The existing upload-path tracing warning persists.
  On the loopback production build, Chromium checked all nine public pages at
  mobile/desktop widths, the Services viewport matrix and eight anchors,
  existing address and schema identity, links, and four intercepted public
  form outcomes with GA4 tracking. The SEO auditor passed the nine routes and
  core checks, and correctly exited 1 for 53 missing recovery images out of
  62 references. No local asset failures were suppressed. Optimization was off.

The SEC-01 review below records the historical findings on FIX-09, not
remaining application gaps in this local candidate.

## SEC-01 local verification — 5 December 2026

Both CMS-only upload routes now validate the existing HS256 admin session and
its required expiry before touching the request body. Missing, invalid, expired,
tampered or expiry-less sessions return JSON 401; a verified non-admin claim or
disallowed origin returns JSON 403. The live credential model has one
environment-backed administrator and no separate non-admin login. Login and
logout retain the existing cookie and redirects. The verifier fails closed
without a configured secret; no secret or existing session was rotated.

Run `node --test scripts/test-upload-security.mjs` (verified on Node 22.17.0).

| Case | Both routes unless noted |
| --- | --- |
| No cookie, malformed token, expired token, altered signature, missing expiry, unset secret | 401 |
| Verified synthetic non-admin, missing origin, cross-site or different subdomain | 403 |
| Rejected requests | Body unread; isolated directory unchanged; no database dependency or Google calls |
| Authenticated bad multipart, absent file, empty file | 400 |
| Invalid image/PDF contents | 415 |
| Oversize declared or streamed body | 413 |
| Valid admin image | 200; exact raster bytes persisted in isolated storage under a generated filename |
| Valid admin PDF | 200; mock received exact bytes, configured folder and public-reader request |
| Drive folder unset / mock provider failure | 503 / generic 500, no provider details |
| Incorrect login, successful login, logout and admin redirect | Passed; cookie attributes preserved |

Targeted ESLint, standalone TypeScript, `git diff --check`, and a Next.js
production build passed. The existing upload-path Turbopack tracing warning
remains. Loopback HTTP independently confirmed 401 on both upload endpoints
and the admin login redirect. A loopback Chromium login with synthetic
credentials then wrote an actual PNG to isolated storage, reached validation
on the Drive route without a provider call, and confirmed logout revoked browser
access to the upload route. Browser checks confirmed SEO-09 metadata, both
H1s, business schema, eight service anchors, mobile/desktop navigation and
heading visibility, contact links, and four intercepted success/failure form
submissions with the expected analytics behavior. No real form or Drive call ran.
The local auditor returned nine HTTP 200 pages and zero core failures, but
correctly exited 1 for 53 missing recovered uploads out of 62 references.
Checking those recovery-data references against the live asset origin still
left seven missing. A separate audit of the actual live HTML and assets from
both production and the workstation passed: nine pages, 62 image references,
zero core failures and zero missing live assets.

### Related authorization findings — release blockers

- **Critical release blocker (source-confirmed):** CMS Server Actions for
  home/client logos, about/business and contact settings, services/subcards,
  projects, gallery and sectors, and catalog creation/update/reordering/deletion
  lack their own authorization checks. Some remove local files or delete Drive
  objects. The admin-page proxy does not substitute for authorization at each
  mutation. No unauthorized mutation was attempted. Fix and verify these entry
  points before cutover; keep public contact/quote actions and public reads
  available. Some admin settings reads also initialize rows and need review.
- **High:** The Google OAuth bootstrap and callback lack an admin check and a
  session-bound state check, and the callback logs the token response. Assess
  whether to retire those routes or secure a separate OAuth onboarding flow and
  remove credential logging. No credential rotation or live OAuth call ran.
- **Review:** The catalog lookup is read-only but returns an unfiltered record
  and is called from the CMS. Confirm whether unpublished catalogs/fields
  should be accessible. The retired setup route is a 404; public hero and
  contact routes have different intended access models and were left unchanged.

The upload checks cap each multipart request at the existing 20 MiB ingress
limit, restrict publicly served files to inspected raster formats and a 40 MP
pixel budget, avoid overwrites, and require a configured Drive folder. Metadata
inspection is not full raster decoding, PDF header/trailer checks are not PDF
sanitization or malware scanning, and concurrent authorized requests can still
consume memory. Drive permission failures retain the existing inherited-access
fallback; verify provider access separately with non-production credentials.

## SEO-09 production candidate — 5 December 2026

- **Blocked before cutover.** The private Linux candidate and unchanged
  public FIX-09 each passed the complete SEO audit: nine HTTP 200 public
  routes, 62 image references, zero core failures, and zero missing assets.
  The original homepage hero returned 200 with optimization disabled; the
  optimizer returned 404.
- Private Chromium geometry and text hit-testing passed across all nine routes
  at 375 and 1440px and on Services at 320, 390, 768, 1024 and 1920px,
  375×540 and 844×390. No overflow or text overlap was found. At 375×1000,
  homepage H1 text began 48px below the header; Services label and H1 text
  began 68px and 108px below it. The landscape subtitle was readable on scroll.
  Four candidate screenshots were captured using production assets.
- The private candidate rendered the exact approved homepage title and
  description, matching social metadata, one WebSite entity with the approved
  public name and publisher relationship, and the unchanged legal business
  name, address and service area. Both H1s were unchanged. Mobile and desktop
  navigation and all eight service fragments worked. Intercepted browser
  checks passed for phone, email, CMS WhatsApp, directions and GA4; both forms
  emitted one lead on synthetic success and none on synthetic failure. No
  enquiry or analytics conversion was sent. One browser pass reported a
  transient GSAP exception; the diagnostic rerun completed without page or
  hydration errors.
- The public admin page still redirected to login, but source review and empty
  unauthenticated requests showed the upload handlers were reachable without an
  admin session. No payload containing a file was sent. The production
  authorization finding blocked the release; this was not an SEO regression.
- No Nginx cutover, CMS edit, database migration or upload replacement took
  place. See [deployment.md](deployment.md#seo-09-deployment-attempt--5-december-2026-blocked-before-cutover)
  for the backup, candidate, and rollback record.

## FIX-10 production verification — 5 December 2026

- Read-only SSH confirmed Nginx active on upstream `3209`, with the FIX-09
  release online, zero restarts, and `HOME_HERO_OPTIMIZATION=0` both running
  and saved in PM2. The rollback release on `3208` returned HTTP 200. The
  active process sampled at 0% CPU and about 318 MiB RSS. The error log
  contained one unmatched Server Action error; Nginx logged one missing old
  upload path, not a missing image in the current public audit.
- Cache-busted public/upstream checks returned HTTP 200 for all nine routes,
  robots and sitemap. Non-script markup matched except for contact-page
  preload ordering; contact SEO markup and links matched. The public audit
  had zero core failures and zero missing assets across 62 references.
  The services H1, direct-dial CTA, two contact phone links, email, WhatsApp
  and directions were present. The public optimizer returned HTTP 404.
- Three cold mobile Chromium 150 lab loads (390×844, DPR 2, 4× CPU throttle,
  configured 150 ms latency, 1 MB/s download, 150 kB/s upload, Google analytics
  requests blocked) had median LCP **592 ms**, TTFB **159 ms**, CLS **0** and
  **8,123,481** transferred bytes. LCP was a paragraph twice; the hero was the
  LCP element once at **8,820 ms**. The original hero was 4096×2800 and
  transferred **6,389,368 bytes** in each run. This is lab evidence, not
  real-user Core Web Vitals or a like-for-like hero LCP improvement.
- The GA4 data layer contained one configuration for `G-KZ5T18MZCF` per lab
  load. Existing explicit events are `generate_lead`, `click_to_call`,
  `whatsapp_click` and `directions_click`; their payloads contain fixed
  identifiers or no parameters. GA4 receipt and Enhanced Measurement settings
  are unverified. Outbound, page/referrer and form-destination URL collection
  should be reviewed in the GA4 account; no test conversions were sent live.
- SEO manager-supplied Search Console evidence (20 September–2 December 2026):
  112 clicks / 2,024 impressions overall; 100 clicks / 1,779 impressions in
  the UAE (89.3% of clicks). The services URL passed live inspection and an
  indexing request was submitted on 4 December. Actual indexing is pending;
  no duplicate request was submitted. Business Profile access was unavailable.
- Confirmed the known services visibility regression: at 375px the header
  ended at 157px, while the label and H1 started at 72px and 120px. At 1440px
  the settled label had only 1px of clearance, with an oversized split hero.
  No unrelated critical production issue was found. No production changes ran.

## SEO-09 local candidate — 5 December 2026

- Website identity is now `Al Mawasim Decor & Curtains` in `WebSite.name`,
  application name and `og:site_name`, with `Al Mawasim` as the website
  alternate name. The one homepage `WebSite` entity retains its ID, canonical
  URL, language and publisher. The store retains its legal name, CMS address
  and Abu Dhabi `areaServed`. No proposed neighborhood or branch was published.
- The homepage title is `Curtains & Blinds Shop in Abu Dhabi | Al Mawasim`,
  using the existing absolute-title mechanism to avoid a doubled suffix.
  The homepage description and social previews present Abu Dhabi-wide services
  and identify MBZ City as the showroom, not as the service boundary. The CMS
  homepage H1 and subtitle are untouched.
- The fixed header was out of flow while the services hero depended on a
  32px main inset and a large desktop heading with a competing subtitle
  column. The nav now occupies its measured height on `/services` only using
  sticky positioning, retains its scroll animation, and updates anchor spacing
  when its height changes. The services hero uses a content-driven stack, a
  30–60px fluid H1, a readable subtitle width and a dark local contrast layer.
  The 1024px navigation padding is tightened only on this route. The background,
  transition icon, H1, SEO metadata, schema and CMS content are preserved.
  The broader browser check also reproduced a small, existing homepage H1
  overlap at 375px. Mobile homepage text now reserves measured header space
  without changing the transparent navigation, heading, image or CMS content.
- Services passed browser geometry and visible-text hit tests at 320, 360,
  375, 390, 414, 768, 1024, 1280, 1440 and 1920px, plus short mobile,
  landscape, 720×460 reflow equivalent to 200% of a 1440×920 CSS viewport,
  and reduced motion. No horizontal overflow or hero clipping was found.
  Settled label/H1 clearance was 59/107px at 375px and 72/120px at 1440px;
  the subtitle cleared the transition icon by 34px and 30px respectively.
  All eight service fragments resolved, and the H1 remained clear with JavaScript
  disabled. All nine pages passed 375px and 1440px heading-clearance and overflow
  checks. The mobile skip link and keyboard menu activation worked, and desktop
  navigation reached Services. A DOM-only subtitle fixture fit at 320, 375,
  390 and 1440px, with no upload or database changes. The final homepage H1's
  first line cleared the header by 24px at 375px after animation.
- Node 22.17.0 production build with the flag off passed, with the existing
  Turbopack upload-path tracing warning. The local production SEO audit
  returned nine HTTP 200 routes and zero core failures. Its nonzero exit was
  due to 53 missing recovered uploads, not suppressed or substituted. The
  live baseline still had zero missing assets. Repository-wide lint has the
  existing 28 errors and 13 warnings; targeted lint is clean.
  Local intercepted form and link tests saw no lead on failed submissions and
  exactly the expected lead, phone, WhatsApp and directions events. Email and
  real GA4/WhatsApp destinations were not contacted by the test harness.

### Optional homepage CMS update

In **Admin → Home**, copy the current **Hero Subtitle** somewhere safe, paste
the following into that field, then save. Leave **Hero Title**, the image and
all other fields unchanged. To undo the content change, restore the saved
subtitle and save again. This update was not applied to any CMS record.

> Al Mawasim Decor & Curtains provides custom curtains, blinds and interior decor solutions across Abu Dhabi. Visit our MBZ City showroom for personalized designs, professional measurement and expert installation for homes and commercial spaces.

For deployment review, build a private candidate with the original shared
uploads and `HOME_HERO_OPTIMIZATION=0`, run the full audit and verify responsive
navigation before any authorized cutover. Retain FIX-09 as a healthy app rollback
target; roll back the CMS wording independently if it was saved. Preferred site
name adoption, indexing and ranking changes remain Google's decisions.

## FIX-09 production verification — 4 December 2026

The baseline, private candidate and post-cutover audits each returned nine HTTP
200 pages, 62 checked image references, zero core failures and zero missing
assets. HTTP redirected to HTTPS, and the `www` services URL redirected to the
canonical host while preserving the query. The live services H1 changed from
“Our Services” to “Curtains, Blinds & Interior Decor Services in Abu Dhabi”. All
eight service anchors resolved, and all three catalog links were unchanged.

The live homepage delivered the original CMS hero with optimization disabled.
Home, services and contact passed mobile and desktop browser checks with no
horizontal overflow or page errors. Production GA4 configuration was present;
delivery of new conversion events to GA4 was not tested. All 12 production table
fingerprints and 63 upload checksums matched the baseline. See the
[FIX-09 release and rollback record](./deployment.md#fix-09-current-production-release--4-december-2026)
for the active release, protected backup and rollback procedure.

## Published privacy-policy addition

A ninth public route, `/privacy-policy`, is **deployed** after owner approval.
The subsequently requested footer-link removal is also live; the direct page,
its text, metadata and sitemap entry are unchanged. See the
[privacy publication record](./privacy-policy-review.md).
Its canonical/social metadata, page/breadcrumb schema, sitemap entry and the
updated nine-page auditor passed local production-runtime checks. The auditor
now verifies that the policy remains reachable while its footer link is absent,
and resolves fragment-only links against their current page. Browser checks at
1440px and 375px found no overflow.

The current nine-page public-origin audit passed from both the production server
and workstation: 62 image references, zero SEO failures and zero missing images.
The public privacy page and absence of the homepage/footer link were
browser-verified at 375px and 1440px. All 12 database table fingerprints/counts
and all 63 existing uploads remained unchanged. The preceding privacy release
with the visible footer link remains the immediate rollback target.

These checks are not Google OAuth verification: Google's homepage privacy-link
requirement is separate and is not met by keeping only a direct policy URL.

## Original SEO deployment

All eight public pages were reviewed and updated. CMS text, database records,
service ordering, image URLs and PDF URLs were preserved. No database migrations
or content substitutions were performed.

## Current page coverage

| Canonical path | Search intent | Structured data |
| --- | --- | --- |
| `/` | Curtains, blinds and interior decor in Abu Dhabi | WebPage |
| `/about` | Company information | AboutPage, BreadcrumbList |
| `/services` | Curtain and interior decoration services | CollectionPage, BreadcrumbList, CMS-backed Service list |
| `/gallery` | Interior decor inspiration and photographs | CollectionPage, BreadcrumbList, ImageObject list |
| `/projects` | Project portfolio | CollectionPage, BreadcrumbList, CreativeWork list |
| `/sectors` | Residential and commercial interior solutions | CollectionPage, BreadcrumbList, sector Service list |
| `/catalog` | Curtain, flooring and wallcovering catalogs | CollectionPage, BreadcrumbList, DigitalDocument list |
| `/contact` | Business contact and quote requests | ContactPage, BreadcrumbList |
| `/privacy-policy` | Website data handling and Drive catalog disclosures | WebPage, BreadcrumbList |

All canonical URLs use `https://almawasim.ae`. Metadata is maintained in
[the shared SEO configuration](../src/lib/seo.ts). Every page has a distinct
title and description, matching Open Graph/Twitter metadata, and an explicit
canonical. Titles use the brand once rather than stacking suffixes.

## Issues resolved

- Contact previously inherited unrelated homepage Twitter metadata. All public
  routes now define complete social metadata.
- The homepage and footer generated service fragments that did not match the
  actual service section IDs. Links now use the active CMS records' IDs.
- Several pages nested their own `main` inside the public layout's `main`.
  Every public page now has one main landmark and one H1, with improved heading
  hierarchy, associated contact-form labels and accessible navigation controls.
- Framer Motion initially hid readable content in server HTML. Public content
  now renders visibly without JavaScript. GSAP movement effects retain readable
  content and have scoped cleanup; key effects respect reduced motion.
- About counters initially rendered zero. They now render real CMS counts
  before enhancement.
- Responsive images now specify sizes; the home hero and service cards use
  image elements. Deprecated Next.js image `priority` props were replaced on
  the updated public components. Existing image-optimization configuration was
  preserved; this is not a claim of a measured Core Web Vitals improvement.
- Business schema contained fixed hours, coordinates and other details not
  supported by the displayed CMS contact record. It now uses that record's
  address, phone, email and social profiles, with a stable business ID referenced
  throughout the site. Unverified details were removed from markup.
- Service structured data now correctly resolves both relative and absolute
  image URLs and references the same business entity. JSON-LD is escaped before
  insertion into HTML. Duplicate partial service microdata was removed.
- Breadcrumb markup is paired with visible breadcrumb navigation.
- Sitemap timestamps claimed all content changed at sitemap generation time.
  Synthetic timestamps were removed. The sitemap contains only the eight
  canonical public URLs and does not require database access to generate.
- The permanent `www` redirect is defined in
  [Next configuration](../next.config.ts), preserving paths and query strings
  without carrying a local development port into the destination.
- The existing admin authentication guard was migrated from deprecated
  middleware to [Next.js proxy](../src/proxy.ts). Its admin-only scope and
  unauthenticated redirect were verified.
- Login is explicitly `noindex`; missing URLs return the branded 404 with
  `noindex` and do not inherit a homepage canonical.

## Verification

- Production build and its TypeScript check: pass.
- Scoped ESLint covering updated public routes, metadata/schema components,
  proxy and audit script: pass.
- `git diff --check`: pass.
- All eight public routes: HTTP 200, unique metadata, one canonical, one H1,
  one main landmark, parseable page schema, valid schema anchors and service
  fragments.
- All eight `www` variants: HTTP 308 to the matching non-www path, retaining
  query parameters.
- Sitemap/robots discovery, login noindex, admin authentication redirect and
  unknown-route HTTP 404/noindex: pass.
- Browser verification at desktop and at 375px width with JavaScript disabled:
  all eight pages retain visible H1/main content and have no horizontal overflow.
- Production-build runtime audit on port 3100: zero core SEO failures. Referenced
  asset checks against production found no missing assets (62 unique references).
- Deployed on 27 November 2026. The complete audit against
  `https://almawasim.ae` passed from both the server and the workstation: eight
  pages, 62 checked image references, zero failures and zero missing images.
- Live mobile browser checks at 375px passed for all eight pages: visible H1,
  one main landmark, no horizontal overflow and no captured page errors during
  navigation. The new process had no restarts or error-log entries at handoff.
- Post-deployment fingerprints matched for all 12 production database tables;
  all 63 existing uploaded files and the production environment were unchanged.

Repeat the checks against a running local site:

```sh
npm run seo:audit -- http://localhost:3000
```

For a recovered local database without its uploads, explicitly check the page
HTML locally and its asset URLs on production:

```sh
npm run seo:audit -- http://localhost:3000 https://almawasim.ae
```

The auditor is [scripts/audit-seo.mjs](../scripts/audit-seo.mjs). The second
command does **not** mean the updated page code has been deployed.

## Local recovery files and deployment

The local recovery database references 53 uploaded images not present in this
checkout. Local asset checks correctly fail for these files. The same references
are accessible on production. No image URLs were rewritten and no unrelated
placeholder images were substituted. Restore the original uploads separately if
the recovered local website needs to display them; preserve the production
uploads directory during deployment.

These code changes are deployed and verified against the public origin. See the
[deployment and rollback record](./deployment.md) for the active release,
backups and rollback steps. Local working-tree changes remain uncommitted and
were not pushed to GitHub. Inspect the canonical non-www URLs in Search Console
and submit the sitemap. This audit does not access the private GSC property or
establish Google's current indexing decisions.

“Alternate page with proper canonical tag” on a duplicate www URL is not itself
an error requiring that duplicate to be indexed. The preferred non-www URL is
the one to inspect. Canonicals, redirects and sitemap inclusion are consistent
signals, not a guarantee of indexing. See [Google's canonicalization guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

Sitemap changes follow [Google's sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
Structured data follows [Google's content-relevance policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies);
schema presence alone does not imply eligibility for a particular rich result.

The build retains a pre-existing Turbopack file-tracing warning originating in
the upload-path helper; it does not prevent compilation and was not changed as
part of this SEO task.
