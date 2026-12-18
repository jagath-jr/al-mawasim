"use client";

import React, { useRef, useEffect } from "react";
import Image from "@/components/SiteImage";
import { Palette } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getServiceSectionId } from "@/lib/service-urls";

const sectionScrollMargin = "calc(var(--public-header-height, 150px) + 1rem)";

// ========================================
// 1. DATA TYPES (Matching Prisma Schema)
// ========================================

interface SubCard {
  id: string;
  title: string;
  desc: string;
  img: string;
  serviceId: string;
}

interface ServiceSection {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  image: string | null;
  layout: string; // "textLeft" | "textLeftResponsive" | "imageLeft"
  subSectionTitle: string | null;
  isActive: boolean;
  subCards: SubCard[];
}

interface ServicesClientProps {
  heroData: {
    tagline: string;
    title: string;
    description: string;
    backgroundImage: string;
  };
  servicesData: ServiceSection[];
}

// ========================================
// 2. CLIENT COMPONENT
// ========================================

export default function ServicesClient({ heroData, servicesData }: ServicesClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);


useEffect(() => {
  gsap.registerPlugin(ScrollTrigger);

  const ctx = gsap.context(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Hero content: animate movement only.
    // Do not set opacity to 0.
    gsap.fromTo(
      "[data-hero-item]",
      { y: 20 },
      {
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.2,
        clearProps: "transform",
      }
    );

    // Hero decorative icon
    gsap.fromTo(
      "[data-hero-icon]",
      { scale: 0.85 },
      {
        scale: 1,
        duration: 0.6,
        ease: "back.out(2)",
        delay: 0.4,
        clearProps: "transform",
      }
    );

    // Scroll animations: movement only, never hide content.
    const animateElements = (
      selector: string,
      x: number,
      y: number
    ) => {
      gsap.utils.toArray<HTMLElement>(selector).forEach((el) => {
        gsap.fromTo(
          el,
          { x, y },
          {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              once: true,
            },
          }
        );
      });
    };

    animateElements("[data-animate]", 0, 20);
    animateElements("[data-animate-left]", -20, 0);
    animateElements("[data-animate-right]", 20, 0);
  }, containerRef);

  const refresh = () => ScrollTrigger.refresh();

  window.addEventListener("load", refresh);

  const timeout = window.setTimeout(refresh, 500);

  return () => {
    window.removeEventListener("load", refresh);
    window.clearTimeout(timeout);
    ctx.revert();
  };
}, []);

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen bg-[#fdfbf74e] overflow-x-hidden"
    >
      {/* BACKGROUND IMAGE */}
      <div className="fixed top-0 left-0 w-full h-screen -z-10 bg-[linear-gradient(90deg,rgba(26,26,26,0.85)_0%,rgba(255,255,255,0)_100%)]">
        <Image
          src={heroData.backgroundImage}
          alt="Services Hero - Al Mawasim Decor Abu Dhabi"
          fill
          sizes="100vw"
          className="object-cover opacity-60 mix-blend-multiply"
          preload
        />
      </div>

      {/* HERO SECTION */}
      <section className="relative flex min-h-[19rem] w-full items-center bg-black/60 pt-6 pb-16 md:min-h-[22rem] md:pt-10">
        <div className="mx-auto w-full max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <span
            data-hero-item
            className="inline-block bg-[#C5A869]/80 backdrop-blur-sm text-[#1A1A1A] px-5 py-1.5 rounded-full text-sm font-semibold"
          >
            {heroData.tagline}
          </span>
          <h1
            data-hero-item
            className="max-w-[22ch] text-[clamp(1.875rem,4.2vw,3.75rem)] leading-[1.12] font-semibold text-white"
          >
            {heroData.title}
          </h1>
          <p
            data-hero-item
            className="max-w-2xl text-base md:text-xl font-medium leading-snug text-gray-100"
          >
            {heroData.description}
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="relative z-20 bg-[#FDFBF7] rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] pb-32">
        {/* Decorative Top Overlap Icon */}
        <div
          className="absolute top-0 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
        >
          <div
            data-hero-icon
            className="bg-[#C5A869] p-4 rounded-full border-[6px] border-[#FDFBF7] shadow-sm flex items-center justify-center"
          >
            <Palette className="w-6 h-6 text-[#1A1A1A]" strokeWidth={2} />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-24">
          {servicesData.map((section) => {
            const sectionId = getServiceSectionId(section.id);
            const hasSubCards = section.subCards && section.subCards.length > 0;
            const isResponsiveTextLeft = section.layout === "textLeftResponsive";
            const isImageLeft = section.layout === "imageLeft";

            // Text block with directional animation
            const textContent = (
              <div
                data-animate-left={!isImageLeft ? "" : undefined}
                data-animate-right={isImageLeft ? "" : undefined}
                data-animate={undefined}
                className={isResponsiveTextLeft ? "order-2 lg:order-1" : undefined}
              >
                <h2
                  id={`service-title-${section.id}`}
                  className="text-3xl font-bold text-[#9C7C3E] mb-2"
                >
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-lg font-semibold text-[#1A1A1A] mb-4 whitespace-pre-line">
                    {section.subtitle}
                  </p>
                )}
                <p
                  className="text-slate-600 text-sm leading-relaxed whitespace-pre-line"
                >
                  {section.description}
                </p>
              </div>
            );

            // Image block with directional animation (opposite of text)
            const imageContent = section.image && (
              <div
                data-animate-right={!isImageLeft ? "" : undefined}
                data-animate-left={isImageLeft ? "" : undefined}
                data-animate={undefined}
                className={`relative h-[250px] lg:h-[300px] w-full rounded-2xl overflow-hidden shadow-sm ${
                  isResponsiveTextLeft ? "order-1 lg:order-2" : ""
                }`}
              >
                <Image
                  src={section.image}
                  alt={section.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            );

            return (
              <section
                key={section.id}
                id={sectionId}
                aria-labelledby={`service-title-${section.id}`}
                className={
                  !hasSubCards
                    ? "relative grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
                    : "relative"
                }
                style={{ scrollMarginTop: sectionScrollMargin }}
              >
                {sectionId !== section.id && (
                  <span id={section.id} aria-hidden="true" className="absolute top-0 start-0" style={{ scrollMarginTop: sectionScrollMargin }} />
                )}
                {/* Main Row Layer */}
                {hasSubCards ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-12">
                    {isImageLeft ? (
                      <>
                        {imageContent}
                        {textContent}
                      </>
                    ) : (
                      <>
                        {textContent}
                        {imageContent}
                      </>
                    )}
                  </div>
                ) : isImageLeft ? (
                  <>
                    {imageContent}
                    {textContent}
                  </>
                ) : (
                  <>
                    {textContent}
                    {imageContent}
                  </>
                )}

                {/* Sub-Cards Layer */}
                {hasSubCards && (
                  <div className="pt-8">
                    {section.subSectionTitle && (
                      <h3
                        data-animate
                        className="text-2xl font-semibold text-[#9C7C3E] text-center mb-10"
                      >
                        {section.subSectionTitle}
                      </h3>
                    )}

                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 ${
                        section.subCards.length === 2 ||
                        section.subCards.length === 4
                          ? "lg:grid-cols-2 max-w-4xl mx-auto"
                          : "lg:grid-cols-3"
                      } gap-6 mb-6`}
                    >
                      {section.subCards.map((card) => (
                        <div
                          key={card.id}
                          data-animate
                          className="border border-[#EAE1D0] rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow group"
                        >
                          <div className="relative h-48 w-full overflow-hidden">
                            <Image
                              src={card.img}
                              alt={card.title}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <div className="p-5 text-center">
                            {section.subSectionTitle ? (
                              <h4 className="font-semibold text-[#1A1A1A] text-base mb-2">{card.title}</h4>
                            ) : (
                              <h3 className="font-semibold text-[#1A1A1A] text-base mb-2">{card.title}</h3>
                            )}
                            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                              {card.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
