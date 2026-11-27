import Navbar from '@/components/public/Navbar';
import Footer from '@/components/public/Footer'; 
import FloatingWhatsApp from '@/components/public/FloatingWhatsApp'; // Adjust this path if necessary
import BusinessSeo from '@/components/public/BusinessSeo';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <BusinessSeo />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-[#FDFBF7] focus:px-5 focus:py-3 focus:text-[#1A1A1A]">
        Skip to content
      </a>
      <Navbar />
      
      {/* The flex-grow class pushes the footer to the bottom if the page content is short */}
      <main id="main-content" tabIndex={-1} className="flex-grow pt-8 lg:pt-8">
        {children}
      </main>
      
      <Footer />
      
      {/* Floating WhatsApp Button */}
      <FloatingWhatsApp />
    </div>
  );
}
