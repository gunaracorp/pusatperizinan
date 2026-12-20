"use client";

// ============================================================
// PUSATPERIZINAN.COM — WebMCP Provider (Task 109, v1.76.0 "Kilat")
// ============================================================
// Progressive enhancement agent-readiness: bila browser mendukung
// WebMCP (navigator.modelContext.registerTool — feature-detect),
// daftarkan tool READ-ONLY berbasis data statis situs yang benar.
// Tidak ada tool yang mengarang data; tidak ada eksekusi kode;
// tidak ada secret/env; tidak ada operasi destruktif.
//
// Keamanan:
//   • Semua input divalidasi manual (tanpa dependensi baru).
//   • Output ringkas & terstruktur {ok, data} / {ok:false, error}.
//   • Data sumber: src/lib/site.ts + src/lib/landing-data.ts
//     (konstanta publik yang sama dengan yang dirender halaman).
//   • Guard registrasi sekali per load (hot-reload/hydration aman).
// Browser tanpa WebMCP: komponen ini no-op total (nol dampak).
// ============================================================

import { useEffect } from "react";
import {
  SERVICES,
  PROCESS_STEPS,
  FAQS,
  OFFICE_NAME,
  OFFICE_ADDRESS,
} from "@/lib/landing-data";
import { SITE_URL, SITE_NAME, LEGAL_ENTITY, CONTACT, TRUST_METRICS } from "@/lib/site";

/** Bentuk minimal navigator.modelContext (proposal WebMCP). */
interface ModelContextLike {
  registerTool?: (tool: {
    name: string;
    description: string;
    inputSchema: object;
    execute: (input: unknown) => unknown;
  }) => void;
}

type ToolOutput = { ok: true; data: unknown } | { ok: false; error: string };

/** Guard: satu kali registrasi per page-load, idempoten di hot reload. */
let registeredOnce = false;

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

/** Layanan disensor dari field non-serializable (icon: komponen Lucide). */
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

export function WebMcpTools() {
  useEffect(() => {
    if (registeredOnce) return;
    const modelContext = (navigator as Navigator & { modelContext?: ModelContextLike })
      .modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") return; // graceful no-op
    registeredOnce = true;
    try {
      modelContext.registerTool({
        name: "get_business_information",
        description:
          "Informasi resmi PusatPerizinan.com: identitas badan usaha, cakupan layanan, rekam jejak, dan tautan halaman penting.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: (): ToolOutput => ({ ok: true, data: BUSINESS_INFO }),
      });
      modelContext.registerTool({
        name: "list_services",
        description:
          "Daftar layanan perizinan utama yang ditawarkan (id, judul, harga mulai, estimasi durasi) — data statis sama dengan halaman utama.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: (): ToolOutput => ({ ok: true, data: { count: SERVICE_CATALOG.length, services: SERVICE_CATALOG } }),
      });
      modelContext.registerTool({
        name: "get_service_details",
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
      });
      modelContext.registerTool({
        name: "get_contact_information",
        description:
          "Kontak resmi bisnis: telepon, WhatsApp, email, jam operasional, dan alamat kantor pusat SCBD + kantor koresponden.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: (): ToolOutput => ({ ok: true, data: CONTACT_INFO }),
      });
      modelContext.registerTool({
        name: "get_process_steps",
        description: "Empat langkah proses pengurusan izin dari konsultasi sampai izin terbit.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: (): ToolOutput => ({ ok: true, data: { steps: PROCESS_STEPS } }),
      });
      modelContext.registerTool({
        name: "get_frequently_asked_questions",
        description: "Daftar FAQ perizinan yang tampil di halaman utama (pertanyaan & jawaban resmi).",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        execute: (): ToolOutput => ({ ok: true, data: { count: FAQS.length, faqs: FAQS } }),
      });
    } catch (err) {
      // Registrasi gagal (mis. API berubah) — situs tetap normal; log informatif.
      registeredOnce = false;
      console.warn("[WebMCP] registerTool gagal:", err instanceof Error ? err.message : err);
    }
  }, []);
  return null;
}
