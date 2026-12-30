import { HeaderServer } from "@/components/landing/header-server";
import { HeroServer } from "@/components/landing/hero-server";
// PERF-17: teks hero kini server component (prop RSC `copy` ke Hero)
import { HeroCopy } from "@/components/landing/hero-copy";
import { StatsBar } from "@/components/landing/stats-bar";
import { GovernmentChannels } from "@/components/landing/government-channels";
import { Services } from "@/components/landing/services";
import { TaxServices } from "@/components/landing/tax-services";
import { WorkAbroad } from "@/components/landing/work-abroad";
import { VirtualOfficeSection } from "@/components/landing/virtual-office";
import { CertificationsSection } from "@/components/landing/certifications";
import { CatalogTeaser } from "@/components/landing/catalog-teaser";
import { LicenseCheckerTeaser } from "@/components/landing/license-checker-teaser";
import { KnowledgeHub } from "@/components/landing/knowledge-hub";
import { BlogHub } from "@/components/landing/blog-hub";
import { EmailCourse } from "@/components/landing/email-course";
import { HtmlSitemap } from "@/components/landing/html-sitemap";
import { CoverageSection } from "@/components/landing/coverage";
import { CostCalculatorTeaser } from "@/components/landing/cost-calculator-teaser";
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
import { ChatLink } from "@/components/landing/chat-link";
import { BottomNavStatic } from "@/components/landing/bottom-nav-static";
import { ConsentVanilla } from "@/components/landing/consent-vanilla";
import { IconSprite } from "@/components/icons/icons";
import { FAQS } from "@/lib/landing-data";
import { SITE_URL } from "@/lib/site";

// ============================================================
// PUSATPERIZINAN.COM — Landing Page Utama (v1.85.0 "PERF-18")
// Konsultan Perizinan, Perpajakan & Penempatan PMI #1 Indonesia
// ------------------------------------------------------------
// ARSITEKTUR ZERO-JS (PERF-18): SELURUH halaman kini server component
// murni — TIDAK ADA satu pun "use client", TIDAK ADA hidrasi React,
// TIDAK ADA chunk JS di jalur kritis. Target: PSI mobile 100.
//   • Nol TBT: tak ada script yang memblokir main thread.
//   • Interaksi  = elemen HTML native (details/radio/checkbox/form GET)
//     + vanilla mikro inline (di bawah, <2 KB total).
//   • Fitur client 1:1: widget interaktif pindah ke halaman khusus
//     (/kalkulator, /cek-izin, /konsultasi) yang tetap punya React.
//   • i18n 30 bahasa tetap hidup via data-lang CSS dual-render +
//     form GET ?lang= (boot script di <head> root layout).
//   • PWA: SW tetap terdaftar via vanilla mikro.
//   • Consent UU PDP: banner vanilla — GA4 hanya setelah "Terima".
//   • SEO: konten LEBIH banyak di HTML (36 layanan, 16 panduan
//     penuh, 38 provinsi, kedua panel pajak/PMI) + JSON-LD.
// ============================================================

// M01: FAQPage JSON-LD di-emisi di sini (server, hanya beranda) —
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

// Vanilla mikro — konsent banner + theme toggle + menu anchor close +
// ref capture + SW register + trackEvent bridge untuk form native.
const PP_BOOT_SCRIPT = `(function(){
/* ---- persetujuan cookie (kontrak lib/consent.ts) ---- */
function getConsent(){try{var v=localStorage.getItem("pp-consent-v1");return v==="granted"||v==="essential"?v:null}catch(e){return null}}
function loadAnalytics(){if(document.getElementById("pp-ga"))return;
 var s=document.createElement("script");s.async=true;s.id="pp-ga";
 s.src="https://www.googletagmanager.com/gtag/js?id=G-KMZRQJQXCB";
 document.head.appendChild(s);}
if(getConsent()==="granted")setTimeout(loadAnalytics,1200);
window.addEventListener("pp-consent-change",function(e){if(e.detail==="granted")loadAnalytics();});
setTimeout(function(){
 if(getConsent())return;
 var tpl=document.getElementById("pp-consent-tpl");if(!tpl)return;
 var host=document.createElement("div");host.className="cc-host";
 host.appendChild(tpl.content.cloneNode(true));
 document.body.appendChild(host);
 requestAnimationFrame(function(){host.classList.add("cc-visible")});
 host.addEventListener("click",function(ev){
   var b=ev.target.closest("[data-consent]");if(!b)return;
   var d=b.getAttribute("data-consent");
   try{localStorage.setItem("pp-consent-v1",d)}catch(e){}
   host.classList.remove("cc-visible");setTimeout(function(){host.remove()},200);
   try{window.dispatchEvent(new CustomEvent("pp-consent-change",{detail:d}))}catch(e){}
   if(d==="granted")loadAnalytics();
 });
},1200);
/* ---- theme toggle (kontrak lib/theme-init.ts) ---- */
document.addEventListener("click",function(ev){
 var b=ev.target.closest("[data-theme-toggle]");
 if(b){var d=document.documentElement;var dark=d.classList.toggle("dark");
  d.style.colorScheme=dark?"dark":"light";
  try{localStorage.setItem("pp-theme",dark?"dark":"light")}catch(e){}}
 /* ---- menu mobile: tutup details saat anchor diklik ---- */
 var a=ev.target.closest(".mnav a[href^='#'], .mnav a[href='#']");
 if(a){var dd=a.closest("details.mnav");if(dd)dd.removeAttribute("open");}
});
/* ---- ref afiliasi (parity RefCapture) ---- */
try{var m=location.search.match(/[?&]ref=([A-Za-z0-9_-]+)/);
 if(m){localStorage.setItem("pp-ref",m[1]);localStorage.setItem("pp-ref-at",String(Date.now()))}}catch(e){}
/* ---- PWA service worker (parity SwRegister) ---- */
if("serviceWorker" in navigator&&location.protocol==="https:"){
 window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})});
}
/* ---- trackEvent bridge → dataLayer (GA4 stub di <head>) ---- */
window.trackEvent=function(name,params){try{window.dataLayer.push(Object.assign({event:name},params||{}))}catch(e){}};
/* ---- konversi form native → GA4 (form beranda memakai action POST) ---- */
document.addEventListener("submit",function(ev){
 var f=ev.target;if(!(f instanceof HTMLFormElement))return;
 var act=f.getAttribute("action")||"";
 if(act.indexOf("/api/leads/form")===0)window.trackEvent("generate_lead",{source:(f.querySelector('[name=source]')||{}).value||"hero"});
 if(act.indexOf("/api/subscribe/form")===0)window.trackEvent("sign_up",{method:"email-course"});
},true);
})();`;

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Sprite ikon — SATU blok <symbol> untuk semua <use> di halaman */}
      <IconSprite />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(homeFaqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* Vanilla mikro (<2 KB inline, nol jaringan) — lihat dok di atas */}
      <script dangerouslySetInnerHTML={{ __html: PP_BOOT_SCRIPT }} />
      <HeaderServer />
      <main className="flex-1">
        {/* Bar progres baca — CSS scroll-driven, tanpa JS */}
        <div
          aria-hidden="true"
          className="css-scroll-progress fixed top-0 left-0 right-0 h-[3px] z-[55] origin-left bg-gradient-to-r from-primary via-emerald-500 to-gold"
        />
        <HeroServer copy={<HeroCopy />} />
        <StatsBar />
        <GovernmentChannels />
        <Services />
        <TaxServices />
        <WorkAbroad />
        <VirtualOfficeSection />
        <CertificationsSection />
        <CatalogTeaser />
        <LicenseCheckerTeaser />
        <CostCalculatorTeaser />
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
      {/* Chat AI → halaman konsultasi (nol JS, konversi tetap) */}
      <ChatLink />
      {/* Bottom nav mobile — server-rendered (parity visual) */}
      <BottomNavStatic />
      {/* Banner persetujuan UU PDP — template vanilla */}
      <ConsentVanilla />
    </div>
  );
}
