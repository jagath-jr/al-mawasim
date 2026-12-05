# Public-site SEO audit and implementation

Date: 27 November 2026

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
