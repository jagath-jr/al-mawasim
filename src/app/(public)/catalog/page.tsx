// src/app/(public)/catalog/page.tsx
import { prisma } from "@/lib/prisma";
import Image from "@/components/SiteImage";
import Link from "next/link";
import JsonLd from "@/components/public/JsonLd";
import { absoluteUrl, BUSINESS_ID, itemList } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const catalogs = await prisma.catalog.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });

  return (
    <div className="min-h-screen bg-[#FDFBF7] pt-32 pb-20">
      <JsonLd data={itemList("/catalog", catalogs.map((catalog) => ({
        "@type": "DigitalDocument",
        "@id": absoluteUrl(`/catalog#catalog-${catalog.id}`),
        name: catalog.title,
        description: catalog.description,
        url: absoluteUrl(catalog.pdfUrl),
        encodingFormat: "application/pdf",
        ...(catalog.thumbnail ? { thumbnailUrl: absoluteUrl(catalog.thumbnail) } : {}),
        publisher: { "@id": BUSINESS_ID },
      })))} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* OPTIMIZED SEO HEADER SECTION */}
        <div className="text-center mb-16">
          <span className="inline-block bg-[#C5A869]/20 text-[#9C7C3E] px-4 py-1.5 rounded-full text-sm font-bold mb-4">
            Our Collections
          </span>
          {/* SEO H1 Tag */}
          <h1 className="text-3xl md:text-5xl font-bold text-[#1A1A1A] leading-tight">
            Curtains, Blinds, Wallcovering & Flooring Collections
          </h1>
          {/* SEO Paragraph with Internal Links and Target Keywords */}
          <p className="mt-6 text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Browse our extensive collection of premium interior design materials. Download our PDF catalogs to explore luxury fabric swatches, modern <strong>wallcoverings</strong>, and durable <strong>SPC flooring in Abu Dhabi</strong>. Need help choosing the right LVT or laminate flooring? <Link href="/contact" className="text-[#C5A869] font-semibold hover:underline">Contact our local experts</Link> for a free consultation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {catalogs.map((catalog) => (
            <article key={catalog.id} id={`catalog-${catalog.id}`} className="scroll-mt-40 bg-white rounded-2xl overflow-hidden border border-[#9C7C3E]/20 shadow-sm hover:shadow-md transition-shadow">
              {catalog.thumbnail ? (
                <div className="relative h-64 w-full">
                  <Image src={catalog.thumbnail} alt={`${catalog.title} catalog cover`} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                </div>
              ) : (
                <div className="h-64 w-full bg-gray-100 flex items-center justify-center border-b border-[#9C7C3E]/20">
                  <span className="text-gray-400 font-medium">No Cover</span>
                </div>
              )}
              
              <div className="p-6">
                <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">{catalog.title}</h2>
                <p className="text-gray-600 text-sm mb-6 line-clamp-3">{catalog.description}</p>
                
               <Link 
  href={catalog.pdfUrl} 
  aria-label={`View ${catalog.title} PDF catalog`}
  prefetch={false}
  className="inline-flex w-full justify-center items-center gap-2 bg-[#1A1A1A] text-[#C5A869] py-3 rounded-xl hover:bg-[#C5A869] hover:text-[#1A1A1A] transition-colors font-bold"
>
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
  View PDF Catalog
</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
