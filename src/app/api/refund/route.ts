import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";
import { getEffectiveSettings, sendTelegram, sendWhatsapp } from "@/lib/notify";

// ============================================================
// POST /api/refund — pengajuan refund dari formulir web publik
// (/sistem-refund.html) — masuk LANGSUNG ke server dengan nomor
// tiket resmi REF-YYYY-NNN. Tidak lagi lewat email + impor manual:
// Dashboard ACC (GET /api/admin/refunds) membaca tabel ini live.
//
// Pertahanan dasar: honeypot `website` (harus kosong — bot terisi),
// validasi wajib server-side, nominal integer ≥ 0, dan penomoran
// tiket dari hitungan database (bukan input client).
// Notifikasi admin (Telegram/WA) dikirim non-blocking bila kanal
// terpasang — kegagalan tidak pernah menggagalkan pengajuan.
// ============================================================

const EMAIL_RE = /^\S+@\S+\.\S+$/;

function asInt(v: unknown): number {
  const n = parseInt(String(v ?? "").replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function str(v: unknown, max = 300): string {
  return String(v ?? "").trim().slice(0, max);
}

export async function POST(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/refund");
  if (guard) return guard;

  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ success: false, error: "Request tidak valid" }, { status: 400 });
    }

    // Honeypot: kolom tersembunyi wajib kosong (diisi bot → ditolak diam-diam)
    if (str(body.website).length > 0) {
      return NextResponse.json({ success: true, data: { ticket: "REF-OK" } });
    }

    // ---------- Validasi wajib (paritas dengan form 5 langkah) ----------
    const jenis = str(body.jenis) === "Badan Usaha" ? "Badan Usaha" : "Perorangan";
    const nama = str(body.nama, 150);
    const identitas = str(body.identitas, 100);
    const email = str(body.email, 150);
    const wa = str(body.wa, 50);
    const layanan = str(body.layanan, 250);
    const spk = str(body.spk, 150);
    const alasan = str(body.alasan, 250);
    const tahap = str(body.tahap, 200);
    const bankPemilik = str(body.bankPemilik, 150);
    const bankNama = str(body.bankNama, 100);
    const bankNo = str(body.bankNo, 50);

    const dibayar = asInt(body.dibayar);
    const jumlah = asInt(body.jumlah);
    const tier = Math.min(5, Math.max(1, asInt(body.tier) || 2));
    const mataUang = (str(body.mataUang, 3) || "IDR").toUpperCase();

    if (nama.length < 3) {
      return NextResponse.json({ success: false, error: "Nama lengkap wajib diisi (min. 3 huruf)" }, { status: 400 });
    }
    if (!identitas) {
      return NextResponse.json({ success: false, error: "NIK / paspor / NIB wajib diisi" }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ success: false, error: "Email tidak valid" }, { status: 400 });
    }
    if (!wa) {
      return NextResponse.json({ success: false, error: "Nomor WhatsApp/telepon wajib diisi" }, { status: 400 });
    }
    if (!layanan || layanan === "-") {
      return NextResponse.json({ success: false, error: "Pilih layanan yang diajukan refund" }, { status: 400 });
    }
    if (!spk) {
      return NextResponse.json({ success: false, error: "Nomor SPK/perjanjian wajib diisi" }, { status: 400 });
    }
    if (dibayar <= 0) {
      return NextResponse.json({ success: false, error: "Total yang sudah dibayar wajib diisi" }, { status: 400 });
    }
    if (!alasan) {
      return NextResponse.json({ success: false, error: "Alasan permohonan wajib dipilih" }, { status: 400 });
    }
    if (!tahap) {
      return NextResponse.json({ success: false, error: "Tahapan pekerjaan terakhir wajib dipilih" }, { status: 400 });
    }
    if (jumlah <= 0) {
      return NextResponse.json({ success: false, error: "Jumlah refund diminta wajib diisi" }, { status: 400 });
    }
    if (!bankPemilik || !bankNama || !bankNo) {
      return NextResponse.json({ success: false, error: "Rekening tujuan (pemilik, bank, nomor) wajib diisi" }, { status: 400 });
    }
    // Kebijakan kepatuhan form: pemilik rekening = nama pemohon
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (norm(bankPemilik) !== norm(nama)) {
      return NextResponse.json(
        { success: false, error: "Nama pemilik rekening harus sama dengan nama pemohon (kebijakan kepatuhan)" },
        { status: 400 }
      );
    }

    // Lampiran (string[]) — sanitasi ringan
    const lampiran = Array.isArray(body.lampiran)
      ? (body.lampiran as unknown[]).map((l) => str(l, 80)).filter(Boolean).slice(0, 12)
      : [];

    // ---------- Nomor tiket server-side: REF-YYYY-NNN ----------
    const year = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric" }).format(new Date());
    const prefix = `REF-${year}-`;
    const existing = await db.refundTicket.count({ where: { ticket: { startsWith: prefix } } });
    const ticket = `${prefix}${String(existing + 1).padStart(3, "0")}`;

    const nowIso = new Date().toISOString();
    const created = await db.refundTicket.create({
      data: {
        ticket,
        jenis,
        nama,
        identitas,
        npwp: str(body.npwp, 100) || null,
        email,
        wa,
        alamat: str(body.alamat, 300) || null,
        layanan,
        layananId: str(body.layananId, 40) || null,
        grup: str(body.grup, 60) || null,
        tier,
        negara: str(body.negara, 150) || null,
        mataUang,
        layananManual: str(body.layananManual, 250) || null,
        spk,
        tglSpk: str(body.tglSpk, 20) || null,
        nilai: asInt(body.nilai),
        dibayar,
        metode: str(body.metode, 60) || null,
        tglBayar: str(body.tglBayar, 20) || null,
        alasan,
        tahap,
        jumlah,
        jelaskan: str(body.jelaskan, 2000) || null,
        bankPemilik,
        bankNama,
        bankJenis: str(body.bankJenis, 40) || null,
        bankNo,
        bankCabang: str(body.bankCabang, 100) || null,
        bankNegara: str(body.bankNegara, 60) || "Indonesia",
        bankSwift: str(body.bankSwift, 30) || null,
        lampiran: JSON.stringify(lampiran),
        status: "AJ",
        hist: JSON.stringify([{ ts: nowIso, aksi: "Pengajuan diterima via formulir web — tercatat di server", catatan: "" }]),
        ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null,
        userAgent: req.headers.get("user-agent")?.slice(0, 300) || null,
      },
    });

    // ---------- Notifikasi admin (non-blocking, tidak menggagalkan) ----------
    void (async () => {
      try {
        const s = await getEffectiveSettings();
        if (!s.telegramEnabled && !s.whatsappEnabled) return;
        const text =
          `🧾 REFUND BARU MASUK!\nTiket: ${created.ticket}\nNama: ${created.nama} (${created.jenis})\n` +
          `Layanan: ${created.layanan}\nJumlah diminta: ${created.mataUang} ${new Intl.NumberFormat("id-ID").format(created.jumlah)}\n` +
          `Tahap: ${created.tahap}\nSPK: ${created.spk}\nRekening: ${created.bankNama} a.n. ${created.bankPemilik}\n` +
          `WA: ${created.wa} · Email: ${created.email}\n→ Buka /sistem-refund.html → Dashboard ACC`;
        const jobs: Promise<unknown>[] = [];
        if (s.telegramEnabled && s.telegramBotToken && s.telegramChatId) {
          jobs.push(sendTelegram(s.telegramBotToken, s.telegramChatId, text));
        }
        if (s.whatsappEnabled && s.whatsappApiToken && s.whatsappTarget) {
          jobs.push(sendWhatsapp(s.whatsappProvider, s.whatsappApiToken, s.whatsappTarget, text));
        }
        await Promise.allSettled(jobs);
      } catch {
        // notifikasi best-effort — pengajuan sudah aman di server
      }
    })();

    return NextResponse.json({ success: true, data: { ticket: created.ticket, createdAt: created.createdAt } });
  } catch (e) {
    console.error("[refund] POST error:", e);
    return NextResponse.json({ success: false, error: "Gagal menyimpan pengajuan" }, { status: 500 });
  }
}
