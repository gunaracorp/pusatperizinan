// PERF-18 (v1.85.0): pengganti ChatWidget di beranda — tombol mengambang
// SERVER-RENDERED berupa tautan nyata ke /konsultasi (chat AI RIZKI
// lengkap + form lead). Visual identik dengan trigger chat, nol JS:
// tidak ada React, tidak ada framer-motion, tidak ada chunk.
// Konversi tetap tercatat di /konsultasi (halaman punya widget penuh).
export function ChatLink() {
  return (
    <a
      href="/konsultasi"
      aria-label="Chat dengan konsultan AI — buka halaman konsultasi"
      title="Chat Konsultan AI RIZKI — buka halaman konsultasi"
      className="fixed bottom-5 right-5 z-[60] h-14 w-14 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 bg-primary text-primary-foreground motion-reduce:transition-none motion-reduce:hover:scale-100"
      data-analytics="chat_open"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
    </a>
  );
}
