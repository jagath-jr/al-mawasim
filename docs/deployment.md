# Production deployment and rollback

## SEC-05 — live production and final closeout

**SUCCESS.** The secured SEO-09 release cut over on 5 December 2026 and
final verification and persistence were completed on 7 December 2026.

| Item | Verified value |
| --- | --- |
| Live release | `/var/www/al-mawasim-sec05-20261205-072723` |
| Live process and upstream | `almawasim-sec05-3211`, `127.0.0.1:3211` |
| Live build | `3oSRy06ZWqYzoTiCTNPwN` |
| Secured fallback | `/var/www/al-mawasim-sec05-fallback-20261205-072723` |
| Fallback process and upstream | `almawasim-sec05-fallback-3212`, `127.0.0.1:3212` |
| Fallback build | `N8eEWArwZV0ESxL1uF3CB` |
| Protected backups and rollback evidence | `/root/almawasim-deploy-backups/sec05-20261205-072723` |

The two 201-entry archives included the three previously untracked runtime
modules and both security test suites. Combined SHA-256:
`a155beb25baa52e56edd59ad793a62c975a93d6582b3bb872f721ddca191a3a9`;
fallback: `bf729c97d888550beb7af499ed2516a47bee8728095dce9768e1f2e5011c3e85`.
The fallback restores the FIX-09 appearance where feasible and retains all
security fixes. Release, environment, database, upload, Nginx and PM2 backups
passed verification at deployment; database decode did not restore anything.

Both Linux builds passed on Node 22.17.1 with native sharp. Each passed 8 upload
and 39 CMS tests. Private HTTPS validation confirmed secure cookies, same-origin
login, logout, isolated upload and CMS writes, rejection of foreign Server
Action origins, and overwriting of client-supplied forwarding headers. The
private audits and final public audit passed nine routes and all 62 assets.
Public HTML matched the release; the [SEO audit](seo-audit.md) records the
rendered metadata, browser geometry and endpoints.

At closeout both PM2 processes were online with zero restarts and effective
`HOME_HERO_OPTIMIZATION=0`; sampled CPU was 0.4% each, with 324 MiB active
RSS and 265 MiB fallback RSS. PM2 startup is enabled; the saved dump contains
both secured entries with localhost bind and flag 0. Nine previous unrelated
entries were preserved exactly. The old FIX-09 process was stopped and removed
from startup after verifying no active Nginx references or established port
3209 connections. Release files and backups were preserved. Temporary SEC-05
Next processes, validation proxy and disposable database were stopped; the
container auto-removed. The two verified temporary synthetic credential files
were removed, and no local SEC-05 SSH tunnel listener remained.

All 12 production table fingerprints and 63 upload checksums matched the
pre-cutover baseline. Nginx was active and configuration validation passed.
The active app log held 50 unmatched Server Action messages and four
FormData-related TypeErrors; no reproduced critical regression or new matched
Nginx upstream errors were found. No live Google, SMTP or GA4 delivery test
was performed. Older retained listeners on 3200, 3201, 3202 and 3204 still
bind to wildcard addresses; they are not active or fallback Al Mawasim Nginx
upstreams and were left unchanged. Review their reachability separately.

### SEC-05 secured rollback

On the production host, run:

```sh
bash /root/almawasim-deploy-backups/sec05-20261205-072723/rollback.sh
```

The verified script checks port 3212 and its security responses, applies the
secured fallback site config, validates with `nginx -t`, reloads gracefully,
and reruns public endpoint and SEO checks. Never restore the unprotected
3209 upstream, the production database, or original upload files for an
application rollback. No rollback was necessary during SEC-05.

The sections below are historical. Do not use their old upstreams for a
current rollback.

## SEC-02–04 — local remediation, conditional deployment review

FIX-09 still serves production on port 3209. The stopped SEO-09 release has
none of SEC-01–04 and is not a deployment or rollback candidate. Nothing in
this security batch was deployed. See [the operation inventory and tests](seo-audit.md#sec-0204-authorization-inventory-and-remediation).

### Read-only OAuth exposure assessment

- Scanned 24 Al Mawasim PM2 log files (mtime range 7 October–5 December 2026;
  `root:root`, `0644`, under root's home), 30 Nginx logs (21 November–5
  December retained access dates; `www-data:adm`, `0640`), 21 backup
  log/JSONL files and two backup release/log archives (no internal application
  log members in those archives). Backup root was `root:root`, `0700`.
- **Zero affected files found:** no legacy token-log marker, detectable OAuth
  token or client-secret material, or callback authorization code in retained
  records. The retained Nginx access logs had no matching legacy OAuth requests.
  No matching records were found in the queried PM2 service journal, which
  returned no lines. No configured rsyslog forwarding rule was detected.
  This does not establish that the callback never ran outside retention or
  that there are no external copies. No raw logs or credentials were copied,
  deleted, or printed.
- No credential rotation is required **on this evidence alone**. The old
  logging code remains on live FIX-09; retire or contain it promptly.

### Owner-controlled Google Drive credential provisioning and incident response

Normal CMS upload and deletion use a configured refresh token, not the retired
browser endpoints. When provisioning is needed, use an owner-approved private
OAuth tool following [Google's OAuth web-server flow](https://developers.google.com/identity/protocols/oauth2/web-server),
[token handling guidance](https://developers.google.com/identity/protocols/oauth2/resources/best-practices)
and [Drive scope guidance](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
Use an explicitly registered private callback, validate one-use session-bound
state, use PKCE where supported, and request offline access and the minimum
`drive.file` scope. Verify the account, OAuth app and intended catalog folder,
including visibility of existing managed PDFs. Never re-enable the public
bootstrap or print/expose codes and tokens. Store the client secret and refresh
token directly in restricted server secret storage.

If credential material is later confirmed, preserve and restrict historical
logs/backups and assess copies with the owner. Revoke exposed Google tokens or
the associated grant and replace the affected refresh token; rotate the Google
OAuth client secret only if that secret is exposed or Google requires it.
Plan for grant revocation to affect related tokens. In a coordinated window
verify replacement access to the correct folder, catalog PDF access and a
disposable provider workflow with non-production data. Use updated secrets
on all fallback releases; do not restore exposed values from old backups.
Do not rotate unrelated JWT, SMTP or database secrets without evidence and
approval. No credential actions were performed in this batch.

### Approval-only containment and rollback

If the secured release cannot ship promptly, consider exact path restrictions
in the Al Mawasim vhost only for the two upload APIs (503), the legacy OAuth
bootstrap and callback (404, omit query strings from the log for these paths),
and the private catalog lookup (optional 503). Test normalized/trailing-slash
paths, public images/catalogs, and public form behavior. Upload blocks pause
image/PDF CMS operations; a catalog-lookup block pauses catalog editing;
retiring the legacy OAuth routes does not interrupt configured Drive operations.
None of these require blocking normal public image or catalog reads.

CMS actions do not have unique ingress URLs that make them safe to block by
path alone. Never block all Next.js Server Actions: the public contact and
quote forms use them. An admin UI IP allowlist can reduce exposure but is not
a substitute for action-level checks and cannot secure arbitrary action entry
points. The narrow containment above is incomplete; if FIX-09 is the only
fallback, obtain explicit approval for that residual risk before any cutover.

Use a separately validated secured rollback build where possible. Before a
fresh candidate: review source and newly added modules/tests, verify backups,
revalidate production assets/local shared storage, test a Linux loopback build
with real proxy headers and simulated provider dependencies, and verify the
rollback plan. Preserve the production DB, uploads, current non-exposed
secrets and `HOME_HERO_OPTIMIZATION=0`. If the approved fallback is FIX-09,
prepare its upstream config with the upload and OAuth containment already in
place; validate with `nginx -t`, reload gracefully, and verify endpoint
containment and the public audit before declaring rollback healthy. No
production changes or containment are authorized by this runbook.

## SEC-01 — local hotfix, no production changes

**Historical NO-GO for the SEC-01-only candidate.** SEC-01 closes the two upload-handler gaps in the local
working tree. The stopped SEO-09 build predates the fix and must not be
activated. Independent CMS mutation authorization and OAuth findings remain;
see [the security audit](seo-audit.md#related-authorization-findings--release-blockers).

Read-only production review found 13 upload HTTP 2xx responses in retained
shared Nginx logs (27 November–5 December): ten image and three Drive requests.
All 13 had the site's admin referrer, which is consistent with normal use but
does not prove authentication. Logs also recorded two 400s and six Drive
500s, and the live FIX-09 PM2 log had one Drive success marker. No matching
Nginx upload error lines were found. The 63-file shared upload checksum manifest
matched the prior verified snapshot. No anomalous success was identified from
these records; shared logs, referrers, missing session evidence and lack of
independent Drive audit evidence prevent ruling out abuse.

### Temporary containment and security-aware rollback (approval required)

If remediation cannot ship promptly, back up the live site configuration and
add this location to the Al Mawasim HTTPS virtual host before any generic
regex locations. Do **not** apply it to unrelated virtual hosts:

```nginx
location ~ ^/api/upload(?:-drive)?/?$ {
    return 503;
}
```

Validate with `nginx -t`, then reload gracefully. Check both endpoints return
503, existing public images and catalog links remain readable, and the full SEO
audit still passes. This blocks CMS image uploads and new/replacement catalog
PDF uploads, including workflows that require them, but not public media reads.
It does not contain the separate CMS mutation/OAuth findings. This containment
has **not** been applied.

For a later authorized cutover, archive the reviewed working tree (including
`src/lib/upload-request.ts` and `scripts/test-upload-security.mjs`), verify
fresh backups and checksums, build a new Linux loopback release, and preserve
the production database, shared uploads, configured JWT secret and
`HOME_HERO_OPTIMIZATION=0`. Revalidate auth, same-origin requests through the
actual Nginx headers, CMS workflows with isolated dependencies, and all SEO,
asset, responsive and conversion gates. Never send test files to production.

Prefer a known healthy **secured** rollback release. If FIX-09 is the only
healthy fallback, prepare and verify a site configuration pointing to
`127.0.0.1:3209` **with both upload blocks already present**. If rollback is
necessary, install that approved configuration as one switch, run `nginx -t`
and only then reload gracefully. Verify FIX-09 serves public pages, both upload
paths are blocked, and rerun the full public audit. Do not restore database
contents, replace uploads, or switch back to an uncontained vulnerable release.

## SEO-09 deployment attempt — 5 December 2026 (BLOCKED before cutover)

FIX-09 remains live: `/var/www/al-mawasim-fix09-20261204-124858`,
PM2 `almawasim-fix09-3209`, upstream `127.0.0.1:3209`, build
`G5mTCkSQgKZ1nnphoyOdoT`. Nginx and saved PM2 state were unchanged.

The private SEO-09 release at `/var/www/al-mawasim-seo09-20261205-063441`
was built and tested as PM2 `almawasim-seo09-3210` on `127.0.0.1:3210`,
build `J2DK9NKUvAFR9bfJbEy6T`. Both releases used
`HOME_HERO_OPTIMIZATION=0`. Node 22.17.1, Prisma client generation (no
migration), the Linux build, and native sharp 0.34.5 passed.

Fresh protected backups are under `/root/almawasim-deploy-backups/seo09-20261205-063441`.
Checksums passed for the previous release, environment, PostgreSQL dump,
original uploads, Nginx config, and live/saved PM2 state. The release archive
listing and upload archive comparison passed. The dump was listed and decoded
without a restore. All 12 database table fingerprints and 63 original upload
checksums matched after candidate validation. The 196-entry reviewed source
archive matched the working tree locally; SHA-256
`c8ef2887562871047eee1011d08c00b4dd40d9cedd067fa348621b67eb20c08f`
was verified again on the host.

Both the private candidate and unchanged public site passed the complete SEO
audit (nine pages, 62 image references, zero core failures and zero missing
assets). The admin page redirect check passed. The separate admin-write
authorization check blocked cutover: source review found no session guards in
the upload handlers, and empty unauthenticated requests reached both handlers
on FIX-09 and the candidate. No file was submitted or written. Nginx was not
reloaded; the private candidate was stopped after testing without saving it to
PM2 startup state. Its release directory and all backups were retained.

No SEO-09 rollback is needed: traffic never left FIX-09. For a future authorized
cutover, recheck FIX-09 health, take a fresh pre-cutover copy of this site's
Nginx configuration, and keep port 3209 online. Restore that copy on failure,
run `nginx -t`, gracefully reload Nginx, and rerun
`node /var/www/al-mawasim-fix09-20261204-124858/scripts/audit-seo.mjs https://almawasim.ae`
using Node 22. Do not restore the database or replace uploads for an app rollback.

## FIX-09 current production release — 4 December 2026

**Deployed and verified.** After SSH authentication was restored, Nginx switched
only the Al Mawasim upstream from `127.0.0.1:3208` to `127.0.0.1:3209`.
HTTP verification completed at 12:58:59 UTC; browser, persistence and final
preservation checks were complete by 13:01:54 UTC.

| Item | Verified value |
| --- | --- |
| Live release | `/var/www/al-mawasim-fix09-20261204-124858` |
| Live process | PM2 `almawasim-fix09-3209`, loopback port `3209` |
| Immediate rollback | PM2 `almawasim-footer-3208`, `/var/www/al-mawasim-footer-20261127-1115`, port `3208` |
| Protected backup | `/root/almawasim-deploy-backups/fix09-20261204-124858` |
| Build ID | `G5mTCkSQgKZ1nnphoyOdoT` |
| Runtime | Ubuntu 22.04.1 x86-64, Node 22.17.1, Next.js 16.2.6, sharp 0.34.5 |
| Hero optimization | `HOME_HERO_OPTIMIZATION=0`; original upload HTTP 200, optimizer HTTP 404 |

- Verified all 196 source archive entries against the working tree, including
  the seven reviewed untracked files. The archive excluded local environment,
  dependencies, build output, temporary fixtures, and uploads.
- Verified database dump listing and offline decode, upload archive comparison,
  and checksums for the database, upload and previous-release archives, environment,
  Nginx configuration and PM2 snapshots. No database restore or migration ran.
- The private candidate and live site each passed the nine-page SEO audit with
  62 image references, zero core failures and zero missing assets. Browser checks
  at 375px and 1440px passed for home, services and contact. Candidate phone and
  WhatsApp events were tested with a stub; no real conversion or email was sent.
- All 12 production table fingerprints and all 63 original upload checksums
  matched the baseline. The environment file remained byte-identical. The new
  process had zero restarts and no application error log entries at handoff.
  PM2 boot persistence was updated for the candidate only; saved entries for
  existing processes were preserved.

### FIX-09 rollback

Keep port `3208` available. Confirm the current upstream is still `3209` and
that `3208` returns HTTP 200, then restore the verified pre-cutover configuration:

```sh
(
set -e
export PATH=/root/.nvm/versions/node/v22.17.1/bin:$PATH
backup=/root/almawasim-deploy-backups/fix09-20261204-124858
site=/etc/nginx/sites-available/almawasim.ae
grep -Fq 'proxy_pass http://127.0.0.1:3209;' "$site"
curl --fail http://127.0.0.1:3208/ -o /dev/null
cp -p "$site" "$backup/nginx-before-fix09-manual-rollback.conf"
cp -p "$backup/nginx-pre-cutover.conf" "$site"
if nginx -t; then
  systemctl reload nginx
else
  cp -p "$backup/nginx-before-fix09-manual-rollback.conf" "$site"
  exit 1
fi
curl --fail https://almawasim.ae/ -o /dev/null
node /var/www/al-mawasim-footer-20261127-1115/scripts/audit-seo.mjs https://almawasim.ae
)
```

Do not restore the database or replace uploads for an application rollback.

## Historical footer release state

The footer-navigation release was deployed on 27 November 2026 and verified at
<https://almawasim.ae>. The local changes on branch `SEO` remain uncommitted;
deployment used the complete working-tree source, including new files. No Git
push was performed. Pulling the remote branch alone does not reproduce it.

The live site includes nine public pages, including
<https://almawasim.ae/privacy-policy>. At the owner's subsequent request, its
footer link has been removed while the page, canonical, sitemap and direct URL
remain unchanged. See [the privacy publication record](./privacy-policy-review.md).
The previous privacy release with the visible footer link remains online as the
immediate rollback. Removing the homepage link may affect Google OAuth
verification; this deployment is not a Google compliance certification.

| Item | Production value |
| --- | --- |
| SSH host | `root@188.241.62.49` |
| Active release | `/var/www/al-mawasim-footer-20261127-1115` |
| Active process | PM2 `almawasim-footer-3208`, listening on `127.0.0.1:3208` |
| Previous release, retained online | `/var/www/al-mawasim-privacy-20261127-1100`, PM2 `almawasim-privacy-3207`, port `3207` |
| Site configuration | `/etc/nginx/sites-available/almawasim.ae`, linked from `sites-enabled` |
| Shared uploads | `/var/www/al-mawasim/public/uploads` |
| Database container | `almawasim-postgres-clean`, existing PostgreSQL on loopback port `15432` |
| Node executable | `/root/.nvm/versions/node/v22.17.1/bin/node` |
| Private backup directory | `/root/almawasim-deploy-backups/footer-20261127-1115` |

The system-default Node 12 is too old. Set the Node 22 PATH before running npm or
PM2 maintenance commands. PM2's existing boot service is enabled with that PATH,
and the new process list was saved after successful public verification.

The repository Compose file is a local database service, not the production
website deployment. Other websites and old Al Mawasim staging processes on this
server were not changed.

## Completed rollout and evidence

### Footer-navigation release (current)

- Owner requested removal of the footer policy link while retaining the direct
  URL. Removed the link and its empty wrapper, not the policy page itself.
- Only the footer component and auditor changed; the latter now checks absence
  of the footer link while continuing to verify the policy's HTTP 200, metadata,
  schema, sitemap and host redirects. The policy component's hash is unchanged.
- Fresh verified database, uploads, source, environment, Nginx and PM2 backups
  were saved in the current private backup directory above.
- Copied the current production source and applied only those two source files.
  No local environment or data was transferred. Patch SHA-256:
  `2c227328f81de0bdd21101a177b7db615239e1b96764c3baf1762dfbfefd96ff`.
- Linux build and TypeScript checks passed using Node 22. Build ID:
  `m-sxf79_TBJYQRNEsDcxU`. The existing upload-path tracing warning is unchanged.
- Candidate audit passed before switching Nginx from port `3207` to `3208`.
  Public audits passed from both server and workstation: nine pages, 62 image
  references, zero core SEO failures, zero missing images.
- Browser checks on home and privacy routes at 375px and 1440px confirmed HTTP
  200, zero footer privacy links and no horizontal overflow.
- All 12 database table counts/content fingerprints, all 63 existing uploads and
  the current production environment matched before/after cutover. No migration,
  token renewal, OAuth setting change or Drive file mutation was performed.
- New process is loopback-bound and online with zero restarts and an empty error
  log at handoff. Nginx is active, PM2 state saved and boot persistence enabled;
  previous upstream still returns 200.

Google's [OAuth branding requirements](https://support.google.com/cloud/answer/15549049?hl=en)
require a homepage privacy-policy link for the applicable production/verification
flow. The owner's requested footer omission does not satisfy that requirement
when no other homepage link exists. The page remains public and indexable; this
change is navigation removal, not access control or removal from search.

### Privacy-policy release (preceding release)

- Source comparison found only the approved new privacy page, footer link,
  shared SEO definition and audit-script changes. No schema, dependency manifest
  or other source differences were present.
- Fresh verified database, upload, environment, previous-source, Nginx and PM2
  backups were created in `/root/almawasim-deploy-backups/privacy-20261127-1100`.
- The new directory was populated from the current production source backup,
  then overlaid with only the four reviewed source files. No local environment,
  database, uploads, dependencies or build output were transferred.
- Uploaded patch SHA-256:
  `5741824f44bdfe3789d1fbd06b67d49d2c2106b0f815cea0556834e25138c07d`.
- Node 22 Linux dependency installation, Prisma client generation and build
  passed, with no database migration. Build ID: `rrDV_E7IruRR0N13lG0VB`.
- The private candidate passed the nine-page/62-image SEO audit before Nginx
  switched from port `3206` to `3207`. Nginx validation and reload succeeded.
- Public audits from the server and workstation passed: nine pages, 62 checked
  image references, zero SEO failures, zero missing images. All public footers
  link to the policy; the sitemap and www redirects include the new path.
- Live browser checks confirmed the homepage footer link and policy HTTP 200;
  all seven policy sections fit at 375px and 1440px without horizontal overflow.
- All 12 database table fingerprints/counts, all 63 existing uploaded files and
  the current production environment remained unchanged before/after cutover.
- New process is online with zero restarts and an empty error log at handoff.
  PM2 process persistence was saved; its boot service remains enabled. The
  previous SEO upstream still returns 200.
- OAuth credentials were preserved, not renewed or tested by this deployment.
  Google Cloud Branding/publishing settings were not changed.

### Original SEO release (earlier on 27 November)

- Created a PostgreSQL custom-format dump, verified its table of contents and
  decoded its archive without restoring over production.
- Backed up uploads, previous source, production environment, Nginx configuration
  and process-manager configuration in the private directory above. Database,
  uploads, source and site-configuration archive checksums passed.
- Compared normalized server/local source: differences matched the intended
  changes; Prisma schema and migration files were identical.
- Uploaded a source-only archive excluding all environment files, local uploads,
  dependency directories and build output. Its SHA-256 was verified after upload:
  `9c7553c471ee64d65cae56f4694696ea58a0834715c1f9c8d50cb59fbae6e7e1`.
- Installed dependencies, generated the Prisma client and built on Linux using
  Node 22. Production environment was copied server-side and remains mode `600`.
- Verified the candidate before switching Nginx's sole site upstream from port
  `3204` to `3206`. Nginx configuration validation and reload succeeded.
- Ran the public SEO audit from both the server and this workstation: eight
  pages, 62 image references, zero SEO failures and zero missing image assets.
- All eight `www` variants permanently redirect to their matching non-www URLs,
  preserving queries. Sitemap, robots, private-route redirect, login noindex,
  missing-page HTTP 404/noindex and retired setup HTTP 404 checks passed.
- Browser smoke checks at 375px: all eight pages return 200, display their H1,
  contain one main landmark and have no horizontal overflow or captured page
  errors during navigation.
- Post-cutover comparisons confirmed all 12 database tables' row counts/content
  fingerprints and all 63 pre-existing uploads were unchanged. No migration,
  content rewrite or database restore was performed.
- New process is online with zero restarts and an empty error log at handoff.
  Previous upstream still returns 200 and remains available for rollback.

Private evidence files include `candidate-audit.txt`, `public-audit.txt`,
`data-before.txt`, `data-after.txt`, `uploads-before.sha256` and
`backup-checksums.sha256`. Do not publish the backup directory: it includes
production secrets and database contents.

## Prepared locally

- SEO audit, build and browser verification are recorded in
  [the SEO report](./seo-audit.md).
- All `.env*` files are excluded from the Docker build context. Production
  secrets must be supplied by the host, not baked into an image.
- The retired `/api/setup` endpoint now returns HTTP 404 and cannot create
  database users on an unauthenticated GET request.

## Server discovery and preservation

Before changing the running website, identify its current release, process
manager/container setup, reverse proxy, TLS configuration, production database
and uploaded-files location. Inspect settings without printing secret values.
Confirm the production `JWT_SECRET` is explicitly configured rather than using
the application's fallback. Authentication and authorization review is still
needed for admin mutations and upload endpoints before declaring the application
security-reviewed.

Create a verified database backup and preserve the current release, uploads,
server environment configuration and process/proxy configuration outside the web
root. Record the existing application's health and rollback target.

Never upload the local `.env` or `.env.local`, local database volumes, Windows
`node_modules`, or the development build directory. The local recovery database
on port 5434 is not the production database. Do not replace production data with
it. Existing uploaded files must remain available to both the old and new
releases; this checkout does not contain all recovered upload references.

## Release preparation

Package the reviewed source changes, including new schema helpers, proxy and
404 files, as a complete versioned release. Preserve server-only configuration
and build on the target operating system or compatible CI environment.

In a separate release directory, with production configuration supplied through
the existing host mechanism:

```sh
npm ci
npm run prisma:generate
npm run build
```

Use the production database credentials already configured on the host. Review
the effective environment before starting Next.js: `.env.local` also overrides
`.env` in production, so a copied local recovery override is unsafe.

Create the shared `public/uploads` symlink **after** building. Turbopack rejected
the out-of-project symlink during the first isolated build; deferring it until
runtime allowed the build to pass without modifying the upload-path helper or
the shared files. The successful build retained the existing upload-path
file-tracing warning, not a compilation failure.

These SEO changes do not require a database-schema migration. Do not run
`prisma migrate reset`, `prisma db push`, or the initial migration blindly against
the existing production database. First confirm migration history/schema
compatibility read-only, and review any genuine schema change separately.

## Homepage hero optimization (FIX-07)

`HOME_HERO_OPTIMIZATION=1` opts the homepage hero into the native Next.js
optimizer. Unset or `0` leaves original delivery in place. Set this server-only
variable on the `next start` process (including PM2 workers); it is not a
`NEXT_PUBLIC_*` build setting. Build with the flag off, then enable it on a
private candidate. Restart the process to change modes; a rebuild is not needed
for the documented `next start` deployment. The old development pilot is separate.

The bundled fallback can be optimized directly. The current CMS hero can be
optimized if it is a regular, non-symlink JPEG, PNG or WebP under `UPLOAD_DIR`
and at most 12 MiB. The hero-only source handler checks the current CMS filename
on a cache miss, so a replacement uploaded with a new filename does not require
an environment edit or restart. Remote, unsupported and non-hero images keep
their original delivery path. No original URL, file or database row is rewritten.
The optimized hero uses server-rendered responsive `srcSet`, viewport-aware lazy
loading, and high fetch priority. Chromium otherwise speculatively fetched a
desktop-width image before settling on the mobile viewport. The flag-off path
keeps its existing preload. Recheck this trade-off with production LCP traces.

Before enabling on Linux:

- Verify the Node 22.17.1 process can load native `sharp`, read the shared upload
  directory via the effective `UPLOAD_DIR`, and write `.next/cache/images` in
  its own release. Check the original URL separately: it remains the fallback
  when the browser cannot load the optimized hero.
- Confirm Nginx proxies `/_next/image` to the correct Next upstream, preserves
  the query string and browser `Accept` header, and does not ignore `Vary: Accept`
  if proxy caching is enabled. Test cold and warm requests through the actual
  private Nginx/PM2 path before switching traffic. Direct external access to
  `/api/hero-image/` is not needed by the browser; consider denying or rate-limiting
  it at ingress. Next fetches this source through its internal router.
- Inspect a cold first render and warmed repeat, including actual LCP element,
  responsive selection, status, content type and cache status. Monitor CPU,
  worker RSS, latency, optimizer errors and cache disk usage under concurrent
  misses. The candidate uses a 64 MiB local cache limit, 1-hour minimum TTL,
  12 MiB source limit, 24 MP decode limit and one libvips thread per image
  operation. That per-operation setting is not a worker-wide concurrency cap.
  Each distinct source/width/format can incur a cold encode; separate release
  directories or hosts may have separate caches. Confirm replacement and original
  URL delivery using the real shared storage topology before enabling.

To roll back only optimization, set `HOME_HERO_OPTIMIZATION=0` in the effective
PM2 environment and restart only the candidate/site process (apply updated
environment, e.g. `pm2 restart <site-process> --update-env` for shell-managed
variables). If an ecosystem file provides the value, change its setting instead.
Verify fresh homepage HTML preloads the original hero URL and that the original
responds successfully. Existing browser/proxy cache entries can outlive the flag;
check fresh HTML and any edge cache first. Do not delete uploaded files or restore
the database. The release rollback below remains available if the full candidate
needs to be reverted.

## Candidate verification and cutover

Start the candidate privately on a separate loopback port through the host's
existing process manager. Keep the old release serving users while checking the
candidate's database reads, public pages, existing uploads and authentication
redirects. Do not run two uncoordinated upload writers against different storage
directories.

Run the SEO audit against the candidate, specifying the live asset origin only
when deliberately checking shared production assets. Verify `/api/setup`
returns 404 without a database write. A separate authentication check should
cover admin write endpoints; a redirect to login alone is not sufficient.

Once checks pass, update only the website upstream/release pointer using the
existing hosting configuration. Avoid changing DNS, mail records, database
ports or unrelated websites as part of this rollout.

## Verify and roll back

For the historical footer-navigation release, a rollback switches only this site's Nginx upstream back to
the still-running port `3207`. Inspect the current configuration before using
these commands, especially if a later deployment has occurred:

```sh
export PATH=/root/.nvm/versions/node/v22.17.1/bin:$PATH
curl --fail http://127.0.0.1:3207/ -o /dev/null
cp /etc/nginx/sites-available/almawasim.ae /root/almawasim-deploy-backups/footer-20261127-1115/nginx-before-manual-rollback.conf
cp /root/almawasim-deploy-backups/footer-20261127-1115/nginx-site.conf /etc/nginx/sites-available/almawasim.ae
if nginx -t; then
  systemctl reload nginx
else
  cp /root/almawasim-deploy-backups/footer-20261127-1115/nginx-before-manual-rollback.conf /etc/nginx/sites-available/almawasim.ae
  exit 1
fi
curl --fail https://almawasim.ae/ -o /dev/null
```

The previous privacy release includes the footer link. After rollback the updated
auditor will flag that visibility check even when all nine routes are healthy.
Keep the new process available while diagnosing; no database rollback is
necessary for this code-only deployment.

After switching traffic, check HTTPS, all nine public pages, uploads, login,
logs, 404 handling, canonical tags, robots/sitemap, and permanent `www` redirects:

```sh
npm run seo:audit -- https://almawasim.ae
```

If health checks fail, switch traffic back to the recorded previous release and
retain logs for diagnosis. Do not restore a database backup over new production
writes unless a separately reviewed database-recovery operation is necessary.

Keep the previous release until the new release is verified. After deployment,
inspect canonical non-www URLs and submit the sitemap in Search Console. GSC
coverage changes are not an immediate deployment health check.

## Future Google token updates

The active environment as of FIX-09 is
`/var/www/al-mawasim-fix09-20261204-124858/.env`. Confirm the active Nginx upstream
before changing credentials; older release directories are rollback targets.
Edit only the required credential value securely in the current environment,
preserve a private backup, and restart only the active process:

```sh
export PATH=/root/.nvm/versions/node/v22.17.1/bin:$PATH
HOME_HERO_OPTIMIZATION=0 pm2 restart almawasim-fix09-3209 --update-env
```

Do not print tokens in chat or dump raw OAuth error logs. Adding a privacy page
does not automatically renew a rejected refresh token or publish the OAuth app.
