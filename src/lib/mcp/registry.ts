// ============================================================
// PUSATPERIZINAN.COM — MCP TOOL REGISTRY (SATU SUMBER, DUA KANAL)
// ============================================================
// Task 112 (v1.79.0 "Gerbang"): registry tool READ-ONLY yang dipakai
// BERSAMA oleh dua kanal MCP yang berbeda:
//   1. WebMCP in-browser (src/components/webmcp/webmcp-tools.tsx —
//      navigator.modelContext.registerTool, proposal WebMCP) — ada
//      sejak Task 109/v1.76.0; kini mengimpor registry ini agar data
//      tidak pernah beda antara browser dan server.
//   2. MCP remote HTTP (src/app/mcp/route.ts — transport Streamable
//      HTTP resmi spesifikasi MCP, JSON-RPC 2.0) — endpoint BARU di
//      https://pusatperizinan.com/mcp; kartu /.well-known/mcp/
//      server-card.json kini memiliki endpoint nyata (SEP-1649/2127).
//
// Keamanan (warisan Task 109, tetap berlaku):
//   • Semua tool READ-ONLY dari konstanta publik situs — tanpa DB,
//     tanpa secret/env, tanpa PII, tanpa operasi tulis/destruktif.
//   • Input divalidasi manual (tanpa dependensi baru).
//   • Output ringkas & terstruktur {ok, data} / {ok:false, error} —
//     semua nilai serializable murni (komponen Lucide DISARING).
// ============================================================

import {
  SERVICES,
  PROCESS_STEPS,
  FAQS,
  OFFICE_NAME,
  OFFICE_ADDRESS,
} from "@/lib/landing-data";
import { SITE_URL, SITE_NAME, LEGAL_ENTITY, CONTACT, TRUST_METRICS } from "@/lib/site";
import { APP_VERSION } from "@/lib/version";
import { buildRadar, parseRadarInput, RADAR_SEKTOR, RADAR_SKALA, RADAR_PERMITS, RADAR_USIA } from "@/lib/compliance-forecast";

export type ToolOutput = { ok: true; data: unknown } | { ok: false; error: string };

export interface McpTool {
  name: string;
  /** Judul manusiawi singkat (MCP tools/list `title`, opsional). */
  title: string;
  description: string;
  inputSchema: object;
  execute: (input: unknown) => ToolOutput;
}

function asObject(input: unknown): Record<string, unknown> | null {
  if (typeof input !== "object" || input === null || Array.isArray(input)) return null;
  return input as Record<string, unknown>;
}

function expectId(input: unknown): string | null {
  const o = asObject(input);
  if (!o) return null;
  const id = o.id;
  if (typeof id !== "string" || id.length === 0 || id.length > 64) return null;
  return id.toLowerCase();
}

/** Layanan disaring dari field non-serializable (icon: komponen Lucide). */
const SERVICE_CATALOG = SERVICES.map((s) => ({
  id: s.id,
  title: s.title,
  desc: s.desc,
  price: s.price,
  duration: s.duration,
  popular: Boolean(s.popular),
  features: s.features,
}));

const BUSINESS_INFO = {
  name: SITE_NAME,
  legalName: LEGAL_ENTITY,
  url: SITE_URL,
  foundingYear: CONTACT.foundingYear,
  description:
    "Konsultan perizinan usaha, perpajakan & penempatan pekerja migran Indonesia. NIB, PT/CV/PMA, halal, BPOM, PBG/SLF, AMDAL, PPIU/PPIH, IATA, pajak — garansi 100% uang kembali bila izin gagal karena kesalahan proses.",
  coverage: {
    provinces: TRUST_METRICS.provinces,
    cities: TRUST_METRICS.cities,
  },
  trackRecord: {
    clientRating: TRUST_METRICS.rating,
    reviewCount: TRUST_METRICS.reviewCount,
    clientsServed: TRUST_METRICS.clientsServed,
    permitsIssued: TRUST_METRICS.permitsIssued,
  },
  office: { name: OFFICE_NAME, address: OFFICE_ADDRESS },
  importantPages: [
    `${SITE_URL}/layanan`,
    `${SITE_URL}/katalog`,
    `${SITE_URL}/konsultasi`,
    `${SITE_URL}/tentang-kami`,
    `${SITE_URL}/kontak`,
    `${SITE_URL}/syarat-ketentuan`,
    `${SITE_URL}/kebijakan-privasi`,
  ],
};

const CONTACT_INFO = {
  phoneDisplay: CONTACT.phoneDisplay,
  phoneIntl: CONTACT.phoneIntl,
  whatsapp: `https://wa.me/${CONTACT.whatsapp}`,
  email: CONTACT.email,
  hours: CONTACT.hours,
  officeAddress: {
    name: "Kantor Pusat (SCBD)",
    street: CONTACT.address.street,
    city: CONTACT.address.city,
    region: CONTACT.address.region,
    postalCode: CONTACT.address.postalCode,
    country: CONTACT.address.country,
  },
  correspondenceAddress: {
    name: CONTACT.correspondenceAddress.label,
    street: CONTACT.correspondenceAddress.street,
    city: CONTACT.correspondenceAddress.city,
    postalCode: CONTACT.correspondenceAddress.postalCode,
  },
};

export const MCP_TOOLS: McpTool[] = [
  {
    name: "get_business_information",
    title: "Informasi Bisnis Resmi",
    description:
      "Informasi resmi PusatPerizinan.com: identitas badan usaha, cakupan layanan, rekam jejak, dan tautan halaman penting.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: (): ToolOutput => ({ ok: true, data: BUSINESS_INFO }),
  },
  {
    name: "list_services",
    title: "Daftar Layanan",
    description:
      "Daftar layanan perizinan utama yang ditawarkan (id, judul, harga mulai, estimasi durasi) — data statis sama dengan halaman utama.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: (): ToolOutput => ({
      ok: true,
      data: { count: SERVICE_CATALOG.length, services: SERVICE_CATALOG },
    }),
  },
  {
    name: "get_service_details",
    title: "Detail Layanan",
    description:
      "Detail satu layanan (deskripsi, harga mulai, durasi, fitur). Input: { id } — contoh 'nib', 'pt', 'halal'.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "id layanan, mis. 'nib'" } },
      required: ["id"],
      additionalProperties: false,
    },
    execute: (input: unknown): ToolOutput => {
      const id = expectId(input);
      if (!id) return { ok: false, error: "Input tidak valid: butuh objek { id: string } (1-64 karakter)." };
      const svc = SERVICE_CATALOG.find((s) => s.id === id);
      if (!svc)
        return {
          ok: false,
          error: `Layanan '${id}' tidak ditemukan. Gunakan list_services untuk id yang tersedia.`,
        };
      return { ok: true, data: svc };
    },
  },
  {
    name: "get_contact_information",
    title: "Kontak Resmi",
    description:
      "Kontak resmi bisnis: telepon, WhatsApp, email, jam operasional, dan alamat kantor pusat SCBD + kantor koresponden.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: (): ToolOutput => ({ ok: true, data: CONTACT_INFO }),
  },
  {
    name: "get_process_steps",
    title: "Langkah Proses",
    description: "Empat langkah proses pengurusan izin dari konsultasi sampai izin terbit.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: (): ToolOutput => ({ ok: true, data: { steps: PROCESS_STEPS } }),
  },
  {
    name: "get_frequently_asked_questions",
    title: "FAQ",
    description: "Daftar FAQ perizinan yang tampil di halaman utama (pertanyaan & jawaban resmi).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: (): ToolOutput => ({ ok: true, data: { count: FAQS.length, faqs: FAQS } }),
  },
  {
    name: "predict_compliance_forecast",
    title: "Radar Kepatuhan — Prediksi Kewajiban Berikutnya",
    description:
      "Prediksi kewajiban & izin berikutnya dari PROFIL USAHA (deterministik, mengikuti regulasi Indonesia berlaku — BKPM 5/2024, UU KUP, UU PPN, PP 42/2024): LKPM, SPT tahunan/masa, PPh final 0,5%, BPJS, WLKP, tenggat halal, perpanjangan SLF/PIRT, peluang sektoral (PSE/SBU/PIRT). Input: { sektor, skala, karyawan, usia, permits } — semua opsional, punya default aman. Output: headline tenggat terdekat (dengan tanggal riil & hitungan hari) + timeline item (category kewajiban/perpanjangan/peluang, basis hukum, CTA). Read-only, tanpa data personal.",
    inputSchema: {
      type: "object",
      properties: {
        sektor: {
          type: "string",
          enum: [...RADAR_SEKTOR],
          description: "Sektor usaha: dagang, mamin (makanan-minuman), digital, konstruksi, kesehatan, transportasi, umum.",
        },
        skala: {
          type: "string",
          enum: [...RADAR_SKALA],
          description: "Skala UMK per PP 7/2021: mikro, kecil, menengah, besar.",
        },
        karyawan: {
          type: "integer",
          enum: [0, 1, 10],
          description: "Bucket pegawai: 0 = tanpa pegawai, 1 = 1–9 pegawai, 10 = 10 pegawai ke atas.",
        },
        usia: {
          type: "string",
          enum: [...RADAR_USIA],
          description: "Usia izin sejak terbit: belum (belum punya), baru (<3 bulan), berjalan (3–12 bulan), lama (>1 tahun).",
        },
        permits: {
          type: "array",
          items: { type: "string", enum: [...RADAR_PERMITS] },
          description:
            "Izin/dokumen yang SUDAH dimiliki: nib, badan (PT/CV), pma, pkp, halal, bpom, pirt, pbg, slf, pse, ppiu, tka (memakai tenaga kerja asing).",
        },
      },
      required: [],
      additionalProperties: false,
    },
    execute: (input: unknown): ToolOutput => {
      const parsed = parseRadarInput(input);
      const radar = buildRadar(parsed, new Date());
      return { ok: true, data: { ...radar, input: parsed } };
    },
  },
];

// ------------------------------------------------------------
// Protokol MCP (Streamable HTTP) — versi yang didukung endpoint
// /mcp. Negotiation: bila client menawarkan versi yang tak dikenal,
// server menjawab dengan versi terbaru yang didukung (per spesifikasi).
// ------------------------------------------------------------
export const MCP_PROTOCOL_LATEST = "2025-06-18";
export const MCP_PROTOCOL_SUPPORTED: readonly string[] = ["2025-06-18", "2025-03-26"];

/** serverInfo untuk respons initialize MCP remote. */
export const MCP_SERVER_INFO = {
  name: "pusatperizinan.com",
  title: "PusatPerizinan.com — Perizinan, Pajak & Penempatan PMI",
  version: APP_VERSION,
} as const;

/** Instruksi singkat untuk agen yang baru terhubung (field `instructions`). */
export const MCP_INSTRUCTIONS =
  "Server MCP read-only untuk data publik PusatPerizinan.com (konsultan perizinan, pajak & penempatan PMI Indonesia). " +
  "Gunakan list_services lalu get_service_details untuk harga layanan, get_contact_information untuk kontak resmi, " +
  "get_process_steps untuk alur pengurusan izin, get_frequently_asked_questions untuk FAQ, dan " +
  "predict_compliance_forecast untuk memprediksi kewajiban & izin berikutnya dari profil usaha (LKPM, SPT, BPJS, halal, perpanjangan — per regulasi Indonesia berlaku). " +
  "Seluruh tool hanya membaca data publik — tanpa autentikasi, tanpa penulisan data.";
