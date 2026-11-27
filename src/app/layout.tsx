import "./globals.css";
import type { Metadata } from "next";
import Script from "next/script";
import JsonLd from "@/components/public/JsonLd";
import { BUSINESS_ID, COMPANY_NAME, SITE_URL } from "@/lib/seo";

const GA_ID = "G-KZ5T18MZCF";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: COMPANY_NAME, template: "%s | Al Mawasim" },
  applicationName: COMPANY_NAME,
  authors: [{ name: COMPANY_NAME }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}
        </Script>
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${SITE_URL}/#website`,
          name: COMPANY_NAME,
          alternateName: ["Al Mawasim", "Al Mawasim Decor & Curtains", "المواسم للستائر والديكور"],
          url: `${SITE_URL}/`,
          inLanguage: "en-AE",
          publisher: { "@id": BUSINESS_ID },
        }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
