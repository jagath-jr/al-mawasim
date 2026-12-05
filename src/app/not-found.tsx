import Image from "@/components/SiteImage";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness, Home, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  robots: { index: false, follow: true },
};

const recoveryLinks = [
  {
    href: "/",
    label: "Back to Home",
    description: "Return to the Al Mawasim homepage.",
    icon: Home,
  },
  {
    href: "/services",
    label: "Explore Services",
    description: "Browse curtains, blinds, flooring and interiors.",
    icon: BriefcaseBusiness,
  },
  {
    href: "/contact",
    label: "Contact Our Team",
    description: "Get help finding the right solution.",
    icon: MessageCircle,
  },
];

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#FDFBF7] text-[#1A1A1A]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-[#C5A869]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 -z-10 h-[30rem] w-[30rem] rounded-full bg-[#9C7C3E]/10 blur-3xl"
      />

      <header className="border-b border-[#C5A869]/20 bg-[#FDFBF7]/90 px-6 py-5 backdrop-blur-sm lg:px-12">
        <Link href="/" aria-label="Al Mawasim home" className="inline-block">
          <Image
            src="/AL MAWASIM LOGO (1).png"
            alt="Al Mawasim Decor & Curtains"
            width={300}
            height={90}
            preload
            className="h-12 w-auto sm:h-14"
          />
        </Link>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-16 lg:px-12 lg:py-24">
        <div className="grid w-full items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div className="relative mx-auto w-full max-w-md lg:mx-0">
            <div className="absolute inset-5 rounded-[2rem] border border-[#C5A869]/30" />
            <div className="relative flex aspect-square items-center justify-center rounded-[2rem] bg-[#1A1A1A] p-8 shadow-2xl shadow-[#1A1A1A]/15 sm:p-12">
              <div className="text-center">
                <p className="text-8xl font-bold leading-none tracking-[-0.08em] text-[#C5A869] sm:text-9xl">
                  404
                </p>
                <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-[#FDFBF7]/70" />
                <p className="mt-5 text-sm font-semibold uppercase tracking-[0.3em] text-[#FDFBF7]/70">
                  Page not found
                </p>
              </div>
            </div>
          </div>

          <div className="max-w-xl">
            <p className="mb-4 inline-flex rounded-full bg-[#C5A869]/20 px-4 py-1.5 text-sm font-bold uppercase tracking-wider text-[#9C7C3E]">
              A small detour
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-[#1A1A1A] sm:text-5xl lg:text-6xl">
              This page is no longer part of the collection.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
              The link may be outdated or the page may have moved. Let us help
              you find the curtains, blinds, flooring, or interior solution you
              were looking for.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#C5A869] px-6 py-3.5 font-semibold text-[#1A1A1A] shadow-md transition-colors hover:bg-[#9C7C3E] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#9C7C3E] focus:ring-offset-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Return Home
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-md border border-[#9C7C3E]/40 px-6 py-3.5 font-semibold text-[#9C7C3E] transition-colors hover:border-[#9C7C3E] hover:bg-[#9C7C3E]/10 focus:outline-none focus:ring-2 focus:ring-[#9C7C3E] focus:ring-offset-2"
              >
                Talk to Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      <nav
        aria-label="Helpful links"
        className="border-t border-[#EAE1D0] bg-white/60 px-6 py-8 lg:px-12"
      >
        <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-3">
          {recoveryLinks.map(({ href, label, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-start gap-3 rounded-xl border border-[#EAE1D0] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#C5A869] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#9C7C3E] focus:ring-offset-2"
            >
              <span className="rounded-lg bg-[#C5A869]/20 p-2 text-[#9C7C3E] transition-colors group-hover:bg-[#C5A869] group-hover:text-[#1A1A1A]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-[#1A1A1A]">{label}</span>
                <span className="mt-1 block text-sm leading-5 text-slate-500">
                  {description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </main>
  );
}
