"use client";

import Image from "@/components/SiteImage";
import { Briefcase } from "lucide-react";
import { motion, Variants } from "framer-motion";

const fadeInUp: Variants = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } } };
const staggerContainer: Variants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15 } } };
const slideInLeft: Variants = { hidden: { opacity: 0, x: -40 }, visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: "easeOut" } } };
const slideInRight: Variants = { hidden: { opacity: 0, x: 40 }, visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: "easeOut" } } };

type Sector = { id: string; title: string; subtitle: string; description: string; image: string; };

export default function SectorsClient({ sectors }: { sectors: Sector[] }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden w-full bg-[#fdfbf74e]">
      {/* Background Image */}
      <div className="fixed top-0 left-0 w-full h-screen -z-10 bg-[linear-gradient(90deg,rgba(26,26,26,0.85)_0%,rgba(255,255,255,0)_100%)]">
        <Image src="/sectors/bg-sectors.webp" alt="Interior Sector Overview" fill sizes="100vw" className="object-cover opacity-60 mix-blend-multiply" preload />
      </div>

      {/* Hero Content */}
      <section className="relative w-full h-[350px] md:h-[450px] flex items-center pt-10">
        <motion.div variants={staggerContainer} initial={false} animate="visible" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="space-y-4">
            <motion.span variants={fadeInUp} className="inline-block bg-[#C5A869]/80 backdrop-blur-sm text-[#1A1A1A] px-5 py-1.5 rounded-full text-sm font-semibold tracking-wide">
              Our Service
            </motion.span>
            <motion.h1 variants={fadeInUp} className="text-4xl md:text-5xl lg:text-7xl font-semibold text-white tracking-wide">Sector</motion.h1>
          </div>
          <motion.div variants={fadeInUp} className="mt-6 md:mt-0 md:text-right max-w-md lg:max-w-lg">
            <p className="text-lg md:text-xl font-medium leading-snug drop-shadow-md text-gray-200">Premium Curtains, Blinds & Interior Solutions Abu Dhabi</p>
          </motion.div>
        </motion.div>
      </section>

      {/* Main Content */}
      <div className="relative z-20 bg-[#FDFBF7] rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] pb-0">
        <motion.div initial={false} animate={{ scale: 1, x: "-50%", y: "-50%" }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.5 }} className="absolute top-0 left-1/2 z-30 origin-center">
          <div className="bg-[#C5A869] p-4 rounded-full border-[6px] border-[#FDFBF7] shadow-sm flex items-center justify-center">
            <Briefcase className="w-7 h-7 text-[#1A1A1A]" strokeWidth={1.5} />
          </div>
        </motion.div>

        {/* Intro Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <section className="pt-24 pb-16 lg:pt-32 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
              <motion.div variants={slideInLeft} initial={false} whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="relative w-full h-[300px] md:h-[400px] rounded-2xl overflow-hidden shadow-sm border border-[#EAE1D0]">
                <Image src="/sectors/OurSector-sectors.webp" alt="Industries We Serve" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              </motion.div>
              <motion.div variants={slideInRight} initial={false} whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="space-y-5">
                <h2 className="text-3xl md:text-4xl font-semibold text-[#1A1A1A]">Our Sector</h2>
                <h3 className="text-xl md:text-2xl font-medium text-[#9C7C3E] leading-snug">Interior Solutions for Residential, Commercial & Hospitality Spaces in Abu Dhabi</h3>
                <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                  AL MAWASIM DECOR & CURTAINS provides premium curtains, blinds, flooring, wallpaper installation, upholstery, and interior décor solutions...
                </p>
              </motion.div>
            </div>
          </section>

          <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="text-center py-8">
            <h2 className="text-3xl md:text-5xl font-semibold text-[#1A1A1A]">Industries We Serve</h2>
            <div className="w-24 h-1.5 bg-[#C5A869] mx-auto mt-6 rounded-full"></div>
          </motion.div>
        </div>

        {/* Alternating Sectors List from Database */}
        <section className="flex flex-col w-full pb-20 mt-8">
          {sectors.map((sector, index) => {
            const isReversed = index % 2 !== 0;
            const bgClass = isReversed ? "bg-[#F5F0E6]" : "bg-[#FDFBF7]";

            return (
              <div key={sector.id} id={`sector-${sector.id}`} className={`w-full py-16 lg:py-24 ${bgClass}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                    <motion.div variants={isReversed ? slideInRight : slideInLeft} initial={false} whileInView="visible" viewport={{ once: true, amount: 0.2 }} className={`space-y-4 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}>
                      <h3 className="text-2xl md:text-4xl font-semibold text-[#1A1A1A]">{sector.title}</h3>
                      <h4 className="text-lg md:text-xl font-medium text-[#9C7C3E]">{sector.subtitle}</h4>
                      <p className="text-gray-600 text-sm md:text-base leading-relaxed pt-2 whitespace-pre-line">{sector.description}</p>
                    </motion.div>
                    <motion.div variants={isReversed ? slideInLeft : slideInRight} initial={false} whileInView="visible" viewport={{ once: true, amount: 0.2 }} className={`relative w-full h-[250px] md:h-[320px] rounded-[1.25rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 border border-[#EAE1D0] ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}>
                      <Image src={sector.image} alt={sector.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover transition-transform duration-700 hover:scale-105" />
                    </motion.div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
