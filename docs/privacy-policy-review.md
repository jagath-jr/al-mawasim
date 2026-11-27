# Privacy policy: publication and review record

Status: published on 27 November 2026 after the owner approved the wording's
publication in chat. The URL has not been entered into Google Cloud by this task.
This is a code-grounded notice, not a legal compliance certification or
confirmation of Google's approval.

## Current footer visibility

The owner subsequently requested removal of the footer link on 27 November.
That update is deployed: the link is absent on every public footer, but the
policy page, text, canonical, sitemap entry and direct URL remain unchanged.
Home and policy routes returned 200 at 375px and 1440px with zero footer policy
links and no horizontal overflow. The nine-page/62-image audit passed from both
server and workstation; data, uploads and credentials were preserved.

This does not make the policy private or unindexable. Google's
[OAuth branding requirements](https://support.google.com/cloud/answer/15549049?hl=en)
call for a homepage privacy-policy link; a working direct URL alone does not meet
that homepage-link requirement. This navigation change was made at the owner's
request after explaining the possible verification impact.

## Review the draft

The verified public URL is <https://almawasim.ae/privacy-policy>.
The wording is in [the page component](../src/app/(public)/privacy-policy/page.tsx).
Canonical metadata, page/breadcrumb schema and sitemap coverage are included.
The footer no longer links to the page, as requested by the owner.

The updated SEO auditor verifies all nine public production routes and checks
that privacy links are absent from the footers. The preceding privacy release
with a visible footer link is retained online for rollback;
see [the current deployment record](./deployment.md).

## What the draft discloses

- Contact/quote form fields and Gmail delivery, rather than inventing an inquiry
  table or CRM integration.
- Google Analytics, browser controls, admin session cookies, IP-based form spam
  protection and possible hosting logs; no unsupported cookie-consent panel.
- The Drive application's `drive.file` request, catalog PDF uploads, returned
  file IDs/links, website metadata/thumbnails and public sharing permissions.
- Attempts to remove old PDFs when catalogs are replaced/deleted, without a
  promise that failed Drive deletions, backups or downloaded copies disappear.
- Server-side Google configuration and account-owner revocation, without claiming
  that credentials are never logged or that the app has had a security audit.
- No automatic catalog expiry, instead of making up a 30/90-day retention period.
- Contact details read from the same CMS record as the existing contact page.

## Ongoing owner review

Publication was authorized; the operational details below remain matters for
the owner to maintain as business practices change. They were not independently
verified outside the source repository and deployment checks.

- Confirm the Google consent-screen name is **Almawasim Drive Upload**.
- Confirm the displayed business email is monitored for privacy/deletion requests.
- Review how long inquiry mail, hosting/error logs, backups and disconnected OAuth
  credentials are actually kept. If there are definite business retention rules,
  provide them so the wording can be made more specific.
- Confirm whether off-site business processes add CRM, advertising, marketing,
  data sharing or other handling not visible in this source repository.
- Confirm the public-sharing disclosure: this flow is not confidential document
  storage. Uploaded PDFs receive an `anyone` reader permission when Google allows it.
- Review whether additional consent controls or legal disclosures are needed for
  the business's actual jurisdictions and practices. A privacy page does not
  itself implement analytics consent or establish legal compliance.

## Local verification of the original privacy-page addition

- Production build and TypeScript check passed; the pre-existing upload-path
  file-tracing warning remains unchanged.
- Focused ESLint, editor diagnostics and `git diff --check` passed.
- The nine-page production-runtime SEO audit passed locally: all routes 200,
  canonical/social metadata and schema valid, all footer privacy links present,
  table-of-contents fragments valid, sitemap updated, and www redirects valid.
- All 62 checked image references remained accessible on the existing production
  asset origin. This is not a deployment of the new page or a claim that the
  recovered local checkout contains every production upload.
- Browser checks at 1440px and 375px found all seven policy sections, the footer
  link and the correct H1, without horizontal overflow.
- Preview server: <http://127.0.0.1:3100/privacy-policy>. It serves the local
  production build and was left running for review; it is not publicly hosted.

## Separate outstanding OAuth work

The production token refresh returned `invalid_grant` during the earlier upload
diagnosis. This deployment preserved the latest production configuration exactly
and did not retest or renew credentials. If that token remains rejected, the
owner must reauthorize with the matching client and replace it securely.

The existing OAuth callback logs tokens and its auth/callback routes lack a
complete administrator-bound state/PKCE reconnect flow. Do not present that
existing flow as security-reviewed or use it to handle fresh credentials before
it is secured separately. No OAuth route, token, database record or existing
catalog file is changed by this privacy-page update.

The public page is verified, but the homepage footer link has since been removed
at the owner's request. The privacy URL above can be entered in Google Cloud
Branding; publishing/verification may require restoring a visible homepage link.
Those console actions remain for the Google Cloud project owner.

## Production verification of the original privacy-page addition

- Isolated Linux build and TypeScript check passed before cutover.
- Both private-candidate and public-origin audits passed: nine pages, 62 image
  references, zero SEO failures and zero missing images. The public audit also
  passed from the workstation independently of the server.
- Policy and homepage return HTTP 200. The homepage links to the policy in its
  footer, and all seven policy sections fit at 375px and 1440px without overflow.
- Sitemap, canonical, page/breadcrumb schema and permanent www redirect passed.
- All 12 production database table fingerprints/counts, all 63 existing uploads
  and the production environment were unchanged. No Google Cloud setting or
  Google Drive file was modified by this release.
- Verified backups and the still-running previous release are available for
  rollback. Current active directory/process and updated token-maintenance
  instructions are recorded in [deployment details](./deployment.md).

## Reference requirements

- [Google OAuth branding and privacy disclosures](https://support.google.com/cloud/answer/15549049?hl=en)
- [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy)
- [Drive API scopes](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Google's use of data from partner websites](https://policies.google.com/technologies/partner-sites)
