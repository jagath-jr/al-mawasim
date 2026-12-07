# Al Mawasim SEO handoff — 5 December 2026

**Current status (7 December 2026): SEC-05 is live and verified.** Active
`almawasim-sec05-3211` serves `127.0.0.1:3211`; secured fallback
`almawasim-sec05-fallback-3212` serves `127.0.0.1:3212`. Both PM2 entries
are persisted with optimization off. The old vulnerable FIX-09 process on
3209 is stopped and no longer in PM2 startup. Do not activate the old SEO-09
candidate or use FIX-09 for rollback. See [the live deployment record](deployment.md#sec-05--live-production-and-final-closeout)
for the exact secured rollback command and [the audit](seo-audit.md#sec-05-live-verification--7-december-2026)
for browser and security checks. No CMS content was changed. Inspect the
working tree before any later archive; this closeout began on `SEO` at
`be10f6b` with a clean tree and updated only these three documents.

The remainder is historical planning and validation evidence.

**SEC-02–04 implemented locally; conditional GO for deployment review only.**
The working tree now guards the previously exposed CMS mutations and edit
lookup, keeps public settings read-only, and retires the legacy OAuth routes.
See [the full inventory and tests](seo-audit.md#sec-0204-authorization-inventory-and-remediation)
and [the deployment and containment plan](deployment.md#sec-0204--local-remediation-conditional-deployment-review).
Nothing was deployed, activated, rotated or revoked. FIX-09 still has the
original exposure. Do not reuse the stopped candidate. The next reviewed
archive must include the untracked SEC-01 files and the new
[admin guard](../src/lib/admin-authorization.ts),
[read-only settings module](../src/lib/public-settings.ts) and
[CMS security tests](../scripts/test-cms-security.mjs).

**Earlier SEC-01-only status: NO-GO.** The two upload handlers authorize
requests independently. See [the SEC-01 audit](seo-audit.md#sec-01-local-verification--5-december-2026)
for the test matrix and related release blockers, and [the deployment runbook](deployment.md#sec-01--local-hotfix-no-production-changes)
for exposure findings, approval-only containment and security-aware rollback.
Do not activate the stopped, unpatched SEO-09 candidate. No production
configuration, application, database, uploads or credentials were changed.

**SEO-09 production attempt: BLOCKED before cutover.** FIX-09 remains live on
port 3209. The separate Linux candidate passed the full SEO audit, but the
admin-write authorization check found that the upload handlers lack a session
guard in both releases. No upload was attempted. Resolve or obtain an explicit
decision on the blocker before another cutover attempt. Keep
`HOME_HERO_OPTIMIZATION=0`. See [the deployment record](deployment.md#seo-09-deployment-attempt--5-december-2026-blocked-before-cutover)
for the release, verified backups, build, and rollback.

## Project and Git state

- [almawasim.ae](https://almawasim.ae/): nine public routes in the Next.js 16.2.6
  App Router, React 19, Tailwind CSS 4; admin CMS and Prisma/PostgreSQL.
  Shared SEO helpers emit metadata and JSON-LD; GA4 records lead/contact events.
- Local: Windows PowerShell, Node 22.17.0, Docker recovery PostgreSQL on port
  5434 (not production). Production: Ubuntu 22.04.1 x86-64, Node 22.17.1,
  Nginx → loopback PM2/Next.js, PostgreSQL, and shared original uploads.
  Read [AGENTS.md](../AGENTS.md) and the installed Next.js docs before coding.
- Branch `SEO` tracks `origin/SEO`; at handoff HEAD was `16a3cad` with no
  ahead/behind indication or staged changes. The unstaged files below are
  intentional; the blocked attempt also updated
  [deployment.md](deployment.md). SEC-01 adds source and test files in addition
  to this untracked handoff.

| File | Purpose |
| --- | --- |
| [seo.ts](../src/lib/seo.ts) | Public site name and homepage metadata |
| [root layout](../src/app/layout.tsx) | Application name and existing WebSite entity |
| [BusinessSeo.tsx](../src/components/public/BusinessSeo.tsx) | Shared public alternate name; legal name preserved |
| [NavbarClient.tsx](../src/components/public/NavbarClient.tsx) | Services-only sticky header and measured clearance |
| [ServicesClient.tsx](<../src/app/(public)/services/ServicesClient.tsx>) | Responsive hero, contrast, and service anchor clearance |
| [HomeClient.tsx](<../src/app/(public)/HomeClient.tsx>) | Mobile H1 clearance; CMS copy unchanged |
| [seo-audit.md](seo-audit.md) | FIX-10 and SEO-09 evidence |

**Required untracked SEC-01 source:** [upload-request.ts](../src/lib/upload-request.ts).
Include [the security regression test](../scripts/test-upload-security.mjs) in
the reviewed archive. The seven files that were
untracked during FIX-09 are now tracked at HEAD: [hero source route](<../src/app/api/hero-image/[filename]/route.ts>),
[SiteImage.tsx](../src/components/SiteImage.tsx), [ConversionLinks.tsx](../src/components/public/ConversionLinks.tsx),
[analytics.ts](../src/lib/analytics.ts), [home-hero.ts](../src/lib/home-hero.ts),
[image-optimization-pilot.ts](../src/lib/image-optimization-pilot.ts), and
[whatsapp.ts](../src/lib/whatsapp.ts). Include them in a full source archive.

## Completed work

- **FIX-01–05:** Development image pilot; GA4 conversion events; footer direct
  dial; validated CMS WhatsApp destination; clickable contact details and verified
  Maps directions.
- **FIX-06–10:** Services H1; default-off, hero-only optimizer; combined QA;
  FIX-09 production rollout; read-only FIX-10 production verification.
- **SEO-09 A–E:** Separate public site name from the legal entity; exact homepage
  title and description with matching social metadata; CMS subtitle instructions
  and fixture test; Abu Dhabi-wide targeting with MBZ City as the showroom;
  services hero visibility and mobile homepage header clearance. No new pages.
  See [SEO-09 evidence](seo-audit.md#seo-09-local-candidate--5-december-2026).

## Production, validation, and risks

- Last verified in FIX-10: Nginx targets `127.0.0.1:3209`, PM2
  `almawasim-fix09-3209`, release `/var/www/al-mawasim-fix09-20261204-124858`,
  build `G5mTCkSQgKZ1nnphoyOdoT`. Zero restarts at verification; the flag was
  `0` both running and saved. Rollback process `almawasim-footer-3208` was
  healthy on loopback port 3208. Recheck rather than assuming these are current.
- Live FIX-10 audit: 9 HTTP 200 routes, 62 image references, no core failures or
  missing assets. Local SEO-09 build `zlqiV3Nl15B-zprptB5CK`, TypeScript,
  targeted ESLint, and diff checks passed. Local audit: no core failures, but
  exit 1 for 53 missing recovered uploads. Responsive and synthetic conversion
  checks passed; see the [audit](seo-audit.md) for the viewport matrix and lab data.
- Existing exceptions: 28 repository-wide lint errors, 13 warnings, Turbopack
  upload-path tracing warning, and closed mobile-menu links in the tab order.
  GA4 receipt and Enhanced Measurement settings are unverified. Services
  indexing was requested already and remains pending; do not resubmit merely
  for this release. Google site-name adoption and rankings are not guaranteed.

## Deployment and rollback

Use the [deployment runbook](deployment.md#fix-09-current-production-release--4-december-2026).
Once authorized, reconfirm the live upstream and rollback health, take fresh
verified backups of the release, environment, PostgreSQL, original uploads,
Nginx site config and relevant PM2 state, and record database/upload fingerprints.
Package the reviewed working tree without local env files, recovery data,
uploads, dependencies, build artifacts, or QA fixtures. Build a separate Linux
release with the lockfile, verify native sharp and shared storage access, then
start a private loopback PM2 candidate with optimization off.

Require all nine routes, zero core SEO failures **and zero missing production
assets**, correct rendered brand and homepage metadata, services layout and
anchors, and healthy auth/contact behavior before switching only this site's
Nginx upstream. Repeat public checks after a validated graceful reload and
persist only the healthy candidate. On failure, restore the fresh pre-cutover
Nginx config, run `nginx -t`, reload gracefully, and rerun the public audit
against the previous healthy release. See [FIX-09 rollback](deployment.md#fix-09-rollback)
for the verified pattern. No migrations, database restore, or upload replacement.

**Pending CMS change:** The [optional Hero Subtitle update](seo-audit.md#optional-homepage-cms-update)
was not saved. In **Admin → Home**, copy the current subtitle for rollback, apply
only the documented subtitle if separately authorized, and leave the title,
image, and other settings unchanged. Restore the copied text to undo it.
