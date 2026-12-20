// ============================================================
// PUSATPERIZINAN.COM — Representasi Markdown Beranda
// (Task 109, v1.76.0 "Kilat" — agent-readiness)
// ============================================================
// Content negotiation Accept: text/markdown untuk beranda.
// Sumber data: konstanta publik yang sama dengan yang dirender
// halaman (site.ts + landing-data.ts) — TIDAK ada data karangan,
// tidak ada script/CSS/tracking, tidak ada data internal.
// ============================================================

import { SERVICES, PROCESS_STEPS, FAQS } from "@/lib/landing-data";
import {
  SITE_URL,
  SITE_NAME,
  LEGAL_ENTITY,
  CONTACT,
  TRUST_METRICS,
} from "@/lib/site";

const IMPORTANT_LINKS: Array<[string, string]> = [
  ["Layanan (daftar lengkap)", "/layanan"],
  ["Katalog 1.500+ layanan", "/katalog"],
  ["Konsultasi gratis 30 menit", "/konsultasi"],
  ["Cek Izin dengan AI", "/cek-izin"],
  ["Kalkulator biaya perizinan", "/kalkulator"],
  ["Tentang kami", "/tentang-kami"],
  ["Kontak", "/kontak"],
  ["Syarat dan Ketentuan", "/syarat-ketentuan"],
  ["Kebijakan Privasi", "/kebijakan-privasi"],
  ["Ringkasan mesin-baca (llms.txt)", "/llms.txt"],
];

export function buildHomeMarkdown(): string {
  const lines: string[] = [];
  const out = (s: string) => lines.push(s);

  out(`# ${SITE_NAME}`);
  out("");
  out(
    `Konsultan perizinan usaha, perpajakan & penempatan pekerja migran di Indonesia. Badan usaha: ${LEGAL_ENTITY}. ` +
      `Kantor pusat: ${CONTACT.address.street}, ${CONTACT.address.city} ${CONTACT.address.postalCode}. ` +
      `Melayani ${TRUST_METRICS.provinces} provinsi & ${TRUST_METRICS.cities} kabupaten/kota. ` +
      "Garansi 100% uang kembali bila izin gagal terbit karena kesalahan proses kami."
  );
  out("");
  out(`Sumber kanonik: [${SITE_URL}](${SITE_URL})`);
  out("");

  out("## Layanan utama");
  out("");
  for (const s of SERVICES) {
    out(`### ${s.title}`);
    out("");
    out(`${s.desc}`);
    out("");
    out(`- Harga: ${s.price}`);
    out(`- Durasi: ${s.duration}`);
    out(`- Detail: [${SITE_URL}/layanan](${SITE_URL}/layanan)`);
    out("");
  }

  out("## Langkah proses");
  out("");
  for (const p of PROCESS_STEPS) {
    out(`${p.step}. **${p.title}** — ${p.desc}`);
  }
  out("");

  out("## Pertanyaan yang sering diajukan");
  out("");
  for (const f of FAQS) {
    out(`**${f.q}**`);
    out("");
    out(f.a);
    out("");
  }

  out("## Kontak");
  out("");
  out(`- Telepon/WA: ${CONTACT.phoneDisplay} (${CONTACT.phoneIntl})`);
  out(`- WhatsApp: [chat langsung](https://wa.me/${CONTACT.whatsapp})`);
  out(`- Email: ${CONTACT.email}`);
  out(`- Jam operasional: ${CONTACT.hours}`);
  out(
    `- Kantor pusat: ${CONTACT.address.street}, ${CONTACT.address.city}, ` +
      `${CONTACT.address.region} ${CONTACT.address.postalCode}, ${CONTACT.address.country}`
  );
  out(
    `- Kantor koresponden: ${CONTACT.correspondenceAddress.street}, ` +
      `${CONTACT.correspondenceAddress.city} ${CONTACT.correspondenceAddress.postalCode}`
  );
  out("");

  out("## Halaman penting");
  out("");
  for (const [label, path] of IMPORTANT_LINKS) {
    out(`- [${label}](${SITE_URL}${path})`);
  }
  out("");

  return lines.join("\n");
}
