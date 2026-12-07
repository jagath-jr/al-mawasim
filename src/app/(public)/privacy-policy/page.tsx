import Link from "next/link";
import { getContactSettings } from "@/lib/public-settings";
import PageSeo, { BreadcrumbTrail } from "@/components/public/PageSeo";
import { COMPANY_NAME, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata("/privacy-policy");

const sections = [
  { id: "information", title: "Information you provide" },
  { id: "google-drive", title: "Google Drive catalog integration" },
  { id: "sharing", title: "Public catalogs and service providers" },
  { id: "cookies", title: "Cookies, analytics and technical information" },
  { id: "retention", title: "Storage, retention and deletion" },
  { id: "security", title: "Security and your choices" },
  { id: "contact", title: "Contact us about privacy" },
];

const linkClass = "font-medium text-[#745A29] underline decoration-[#C5A869] underline-offset-4 hover:text-[#1A1A1A]";
const sectionClass = "scroll-mt-40 space-y-4 border-b border-[#EAE1D0] pb-9 last:border-b-0";
const headingClass = "text-xl font-semibold leading-snug text-[#1A1A1A] sm:text-2xl";

export default async function PrivacyPolicyPage() {
  const settings = await getContactSettings();

  return (
    <>
      <PageSeo path="/privacy-policy" />
      <div className="bg-[#FDFBF7] px-5 pb-16 pt-36 sm:px-8 lg:pt-44">
        <article aria-labelledby="privacy-title" className="mx-auto max-w-5xl">
          <header className="max-w-3xl space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#745A29]">Your information, explained</p>
            <h1 id="privacy-title" className="text-4xl font-semibold leading-tight text-[#1A1A1A] sm:text-5xl">Privacy Policy</h1>
            <p className="text-sm text-slate-600">Last updated: <time dateTime="2026-11-27">27 November 2026</time></p>
            <p className="text-lg leading-relaxed text-slate-700">
              {COMPANY_NAME} operates almawasim.ae. This policy explains how the website handles
              inquiries, browsing information and the Google Drive integration used to manage our product catalogs.
            </p>
            <p className="leading-relaxed text-slate-700">
              The integration may appear as <strong>Almawasim Drive Upload</strong> on the Google authorization screen.
              It is intended for company catalog management. Browsing this website does not request access to your Google Drive.
            </p>
          </header>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
            <nav aria-label="Privacy policy sections" className="rounded-2xl border border-[#EAE1D0] bg-white p-6 lg:sticky lg:top-36">
              <h2 className="mb-4 text-base font-semibold text-[#1A1A1A]">On this page</h2>
              <ol className="space-y-3 text-sm leading-relaxed">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className="block text-slate-700 underline-offset-4 hover:text-[#745A29] hover:underline">
                      {index + 1}. {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="min-w-0 space-y-9 rounded-2xl border border-[#EAE1D0] bg-white p-6 text-base leading-relaxed text-slate-700 sm:p-9">
              <section id="information" aria-labelledby="information-title" className={sectionClass}>
                <h2 id="information-title" className={headingClass}>1. Information you provide</h2>
                <p>
                  Contact and quote forms ask for your name, email address, phone number and either a message or the service
                  you are interested in. These details are used to respond to your inquiry and discuss the requested services.
                  Please do not include passwords, payment-card details or other sensitive information in these forms.
                </p>
                <p>
                  Form submissions are sent to our business email using Gmail. The form-handling code does not create a
                  separate inquiry record in the website database; messages can remain in the receiving and sending mailboxes.
                </p>
              </section>

              <section id="google-drive" aria-labelledby="drive-title" className={sectionClass}>
                <h2 id="drive-title" className={headingClass}>2. Google Drive catalog integration</h2>
                <p>
                  Our Google authorization flow requests the <code className="break-all rounded bg-[#F5F0E6] px-1.5 py-0.5 text-sm">drive.file</code> permission.
                  This is per-file access for files created by, opened with or explicitly shared with the application,
                  rather than a request to browse every file in an account.
                </p>
                <p>
                  The integration uploads selected catalog PDFs to the configured Google Drive folder, obtains their file IDs
                  and viewing links, and requests public read permission. Catalog titles, descriptions, PDF links and
                  thumbnail links are stored in the website database. Thumbnail images are stored in website upload storage.
                </p>
                <p>
                  When a catalog is replaced or removed through catalog management, the application attempts to delete the
                  associated old Drive PDF. These operations depend on valid Google authorization and the connected
                  account&apos;s permissions. The integration is not used to read Gmail messages, contacts or calendars.
                </p>
                <p>
                  Google OAuth credentials and a refresh token are stored in server configuration so that the application
                  can authenticate its Drive requests. Never submit these credentials through an inquiry form or include them in a catalog.
                </p>
              </section>

              <section id="sharing" aria-labelledby="sharing-title" className={sectionClass}>
                <h2 id="sharing-title" className={headingClass}>3. Public catalogs and service providers</h2>
                <p className="rounded-xl border border-[#C5A869]/40 bg-[#FDFBF7] p-4 text-[#40351F]">
                  Catalog PDFs are intended for public distribution. Once public sharing is applied, anyone with the link
                  can view or download the PDF. Do not upload confidential documents or personal information to a public catalog.
                </p>
                <p>
                  The website uses hosting and database services to operate, Gmail to deliver inquiries, Google Drive to
                  store and share catalog PDFs, and Google Analytics to understand website use. These providers process
                  information needed to deliver their services; information may be processed outside the UAE.
                </p>
                <p>
                  The Drive integration uses Google file data for the catalog-management purposes described here, not for
                  advertising, selling that data or training AI models. Google explains its own processing in its{" "}
                  <a href="https://policies.google.com/privacy" className={linkClass}>Privacy Policy</a>.
                </p>
                <p>
                  If you follow a WhatsApp, social-media or other external link, the destination service receives information
                  associated with your visit or message under its own privacy practices.
                </p>
              </section>

              <section id="cookies" aria-labelledby="cookies-title" className={sectionClass}>
                <h2 id="cookies-title" className={headingClass}>4. Cookies, analytics and technical information</h2>
                <p>
                  Google Analytics is configured on the website. It can process page views, browser and device information,
                  identifiers and cookies to provide usage statistics. See{" "}
                  <a href="https://policies.google.com/technologies/partner-sites" className={linkClass}>how Google uses information from partner websites</a>.
                </p>
                <p>
                  Administrator sign-in uses an HTTP-only session cookie. The website also uses request IP information
                  for short-term form spam protection, and hosting systems may record technical request and error logs.
                </p>
                <p>
                  You can manage cookies in your browser settings or use browser privacy controls. Blocking cookies or
                  scripts may affect website functionality. This website does not currently provide a separate cookie-preferences panel.
                </p>
              </section>

              <section id="retention" aria-labelledby="retention-title" className={sectionClass}>
                <h2 id="retention-title" className={headingClass}>5. Storage, retention and deletion</h2>
                <p>
                  The website does not apply an automatic expiry period to catalog records or uploaded files. They remain
                  until managed or removed. Inquiry email, operational logs and backups are held separately from catalog records.
                </p>
                <p>
                  Removing a website catalog is not a guarantee that all copies are immediately erased: Google deletion
                  requests can fail, backups may retain copies, and people may already have downloaded a publicly shared PDF.
                  Contact us about a specific file or inquiry so its storage locations can be reviewed.
                </p>
                <p>
                  The connected account owner can revoke the application&apos;s access in{" "}
                  <a href="https://myaccount.google.com/connections" className={linkClass}>Google Account connections</a>.
                  Revoking authorization prevents further authorized Drive operations but does not itself delete previously
                  uploaded files, remove their sharing permissions or erase website catalog records.
                </p>
              </section>

              <section id="security" aria-labelledby="security-title" className={sectionClass}>
                <h2 id="security-title" className={headingClass}>6. Security and your choices</h2>
                <p>
                  The public website uses HTTPS. Administrator sessions use an HTTP-only cookie, and Drive operations
                  require Google authorization. These measures do not make public catalogs private or guarantee that every
                  system is free of security risks.
                </p>
                <p>
                  Contact us to ask about information you have provided, request a correction or request deletion. Please
                  identify the inquiry or catalog concerned without sending account passwords, OAuth tokens or sensitive documents.
                </p>
              </section>

              <section id="contact" aria-labelledby="privacy-contact-title" className={sectionClass}>
                <h2 id="privacy-contact-title" className={headingClass}>7. Contact us about privacy</h2>
                <p>For privacy questions or requests, contact {COMPANY_NAME} using the business details below.</p>
                <address className="space-y-3 break-words not-italic">
                  <p>Email: <a href={`mailto:${settings.email}`} className={`${linkClass} break-all`}>{settings.email}</a></p>
                  <p>Phone: <a href={`tel:${settings.phone1.replace(/[^+\d]/g, "")}`} className={linkClass}>{settings.phone1}</a></p>
                  <p className="whitespace-pre-line">{settings.address}</p>
                </address>
                <p>
                  <Link href="/contact" className={linkClass}>Visit our contact page</Link> for the current office details.
                  This policy should be updated when the website&apos;s data handling changes; the revision date appears at the top.
                </p>
              </section>
            </div>
          </div>
        </article>
      </div>
      <BreadcrumbTrail path="/privacy-policy" />
    </>
  );
}
