# Production deployment and rollback

## Current state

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

For this release, a rollback switches only this site's Nginx upstream back to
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

The active environment is now
`/var/www/al-mawasim-footer-20261127-1115/.env`. Earlier instructions referring
to the SEO or preceding privacy release directories update a rollback, not the live application.
Edit only the required credential value securely in the current environment,
preserve a private backup, and restart only the active process:

```sh
export PATH=/root/.nvm/versions/node/v22.17.1/bin:$PATH
pm2 restart almawasim-footer-3208 --update-env
```

Do not print tokens in chat or dump raw OAuth error logs. Adding a privacy page
does not automatically renew a rejected refresh token or publish the OAuth app.
