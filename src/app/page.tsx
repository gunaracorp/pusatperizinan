import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
// PERF-17: teks hero kini server component (prop RSC `copy` ke Hero client island)
import { HeroCopy } from "@/components/landing/hero-copy";
import { StatsBar } from "@/components/landing/stats-bar";
import { GovernmentChannels } from "@/components/landing/government-channels";
import { Services } from "@/components/landing/services";
import { TaxServices } from "@/components/landing/tax-services";
import { WorkAbroad } from "@/components/landing/work-abroad";
import { VirtualOfficeSection } from "@/components/landing/virtual-office";
import { CertificationsSection } from "@/components/landing/certifications";
import { LicenseCheckerLazy } from "@/components/landing/license-checker-lazy";
import { KnowledgeHub } from "@/components/landing/knowledge-hub";
import { BlogHub } from "@/components/landing/blog-hub";
import { EmailCourse } from "@/components/landing/email-course";
import { HtmlSitemap } from "@/components/landing/html-sitemap";
import { CoverageSection } from "@/components/landing/coverage";
import { CostCalculator } from "@/components/landing/cost-calculator";
import { WhyUs } from "@/components/landing/why-us";
import { OfficeGallery } from "@/components/landing/office-gallery";
import { Process } from "@/components/landing/process";
import { Pricing } from "@/components/landing/pricing";
import { Testimonials } from "@/components/landing/testimonials";
import { TeamSection } from "@/components/landing/team";
import { Comparison } from "@/components/landing/comparison";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";
import { ChatWidgetLazy } from "@/components/landing/chat-widget-lazy";
import { CatalogTeaser } from "@/components/landing/catalog-teaser";
import { FAQS } from "@/lib/landing-data";
import { SITE_URL } from "@/lib/site";

// ============================================================
// PUSATPERIZINAN.COM — Landing Page Utama
// Konsultan Perizinan, Perpajakan & Penempatan PMI #1 Indonesia
// SEO Architecture: Layanan Hulu-Hilir + Jasa Pajak + Kerja Luar Negeri
//   + Virtual Office (1.200+ halaman) + Knowledge Hub + Blog Content Hub + Kursus Email
//   + Jangkauan Nasional + Kalkulator Biaya + Perbandingan + Peta Situs HTML
// Lead Generation Engine + AI Consultant 24/7
// ============================================================

// M01: FAQPage JSON-LD kini di-emisi DI SINI (server, hanya beranda) —
// data persis dari FAQS yang dirender section <Faq/> di bawah,
// sehingga schema & konten terlihat selalu sinkron.
const homeFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#faq`,
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeFaqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main className="flex-1">
        <Hero copy={<HeroCopy />} />
        <StatsBar />
        <GovernmentChannels />
        <Services />
        <TaxServices />
        <WorkAbroad />
        <VirtualOfficeSection />
        <CertificationsSection />
        <CatalogTeaser />
        <LicenseCheckerLazy />
        <CostCalculator />
        <KnowledgeHub />
        <BlogHub />
        <EmailCourse />
        <CoverageSection />
        <WhyUs />
        <OfficeGallery />
        <Process />
        <Pricing />
        <Testimonials />
        <TeamSection />
        <Comparison />
        <Faq />
        <FinalCta />
        <HtmlSitemap />
      </main>
      <Footer />
      <ChatWidgetLazy />
    </div>
  );
}
