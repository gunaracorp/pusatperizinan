"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardList, FileSignature, ReceiptText, Copy, Printer, CheckSquare, Square, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// ROADMAP-99 langkah 42 — template dokumen GRATIS auto-fill:
//   1. Checklist Dokumen Pengurusan (dari data resmi katalog)
//   2. Surat Pernyataan Kepemilikan Usaha
//   3. Kuitansi Jasa (dengan angka → terbilang otomatis)
// Semua diproses DI PERANGKAT pengguna (tanpa upload server) —
// cetak via iframe tersembunyi (anti popup-blocker) + salin teks.
// ============================================================

export interface TemplateLayanan {
  code: string;
  name: string;
  category: string;
  requirements: string[];
}

type Tab = "checklist" | "surat" | "kuitansi";

/** Angka bulat → kalimat terbilang Indonesia (maks miliaran). */
function terbilang(n: number): string {
  const satuan = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
  function tiga(x: number): string {
    const r: string[] = [];
    const ratusan = Math.floor(x / 100);
    const puluhan = Math.floor((x % 100) / 10);
    const sat = x % 10;
    if (ratusan === 1) r.push("seratus");
    else if (ratusan > 1) r.push(satuan[ratusan], "ratus");
    if (puluhan === 1) {
      if (sat === 0) r.push("sepuluh");
      else if (sat === 1) r.push("sebelas");
      else r.push(satuan[sat], "belas");
    } else {
      if (puluhan > 1) r.push(satuan[puluhan]);
      if (sat > 0) r.push(satuan[sat]);
    }
    return r.filter(Boolean).join(" ");
  }
  const angka = Math.floor(Math.abs(n));
  if (angka === 0) return "nol";
  const bagian: [number, string][] = [
    [1_000_000_000, "miliar"],
    [1_000_000, "juta"],
    [1_000, "ribu"],
  ];
  let rest = angka;
  const out: string[] = [];
  for (const [nilai, label] of bagian) {
    const c = Math.floor(rest / nilai);
    if (c > 0) {
      out.push(c === 1 && label === "ribu" ? "seribu" : `${tiga(c)} ${label}`);
      rest %= nilai;
    }
  }
  if (rest > 0) out.push(tiga(rest));
  return out.join(" ");
}

/** Cetak HTML via iframe tersembunyi — tidak memicu popup blocker. */
function printHtml(title: string, innerHtml: string) {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);
  iframe.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
    <style>
      body { font-family: Georgia, 'Times New Roman', serif; color: #111; margin: 40px; line-height: 1.7; }
      h1 { text-align: center; font-size: 18px; letter-spacing: 2px; margin: 0 0 4px; }
      .rule { text-align:center; margin: 0 0 24px; font-size: 12px; }
      table { width: 100%; border-collapse: collapse; }
      td { padding: 3px 0; vertical-align: top; }
      .sign { margin-top: 48px; display: flex; justify-content: space-between; gap: 40px; }
      .sign div { text-align: center; min-width: 220px; }
      .line { margin-top: 64px; border-top: 1px solid #111; padding-top: 4px; }
      ul { padding-left: 20px; }
      .foot { margin-top: 32px; font-size: 10.5px; color: #555; border-top: 1px solid #ddd; padding-top: 8px; }
    </style></head><body>${innerHtml}</body></html>`;
  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => iframe.remove(), 3000);
  };
}

const today = () =>
  new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

export function TemplateDokumenClient({ layananList }: { layananList: TemplateLayanan[] }) {
  const [tab, setTab] = useState<Tab>("checklist");

  // ---- state checklist ----
  const [svcCode, setSvcCode] = useState(layananList[0]?.code ?? "");
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [bizName, setBizName] = useState("");

  // ---- state surat pernyataan ----
  const [sp, setSp] = useState({ nama: "", nik: "", alamat: "", usaha: "", tempat: "" });

  // ---- state kuitansi ----
  const [kw, setKw] = useState({ nomor: `INV/${new Date().getFullYear()}/01`, tanggal: today(), dari: "", kepada: "", deskripsi: "", jumlah: "" });

  const svc = layananList.find((l) => l.code === svcCode);

  const checklistText = useMemo(() => {
    if (!svc) return "";
    const rows = svc.requirements.map((r, i) => `${checked[i] ? "[✓]" : "[ ]"} ${r}`);
    return [
      `CHECKLIST DOKUMEN PENGURUSAN — ${svc.name} (${svc.code})`,
      bizName ? `Atas nama usaha: ${bizName}` : "",
      `Dibuat: ${today()}`,
      "",
      ...rows,
      "",
      "Sumber daftar: PusatPerizinan.com — katalog layanan resmi.",
    ].filter(Boolean).join("\n");
  }, [svc, checked, bizName]);

  const suratText = useMemo(() => {
    const t = today();
    return `SURAT PERNYATAAN KEPEMILIKAN USAHA

Yang bertanda tangan di bawah ini:
  Nama           : ${sp.nama || "________"}
  NIK            : ${sp.nik || "________"}
  Alamat         : ${sp.alamat || "________"}
Dengan ini menyatakan dengan sesungguhnya bahwa:
  1. Jenis usaha : ${sp.usaha || "________"}
  2. Usaha tersebut adalah milik pribadi saya dan saya bertanggung jawab penuh atas seluruh kegiatan dan data yang saya berikan.
  3. Pernyataan ini dibuat untuk keperluan pengurusan perizinan usaha dan/atau administrasi kepatuhan, serta bersedia dipertanggungjawabkan secara hukum apabila di kemudian hari ditemukan ketidaksesuaian data.

${sp.tempat || "________"}, ${t}
Yang membuat pernyataan,


(tanda tangan & nama terang)

CATATAN: template umum gratis dari PusatPerizinan.com — sesuaikan dengan kebutuhan instansi; bukan nasihat hukum.`;
  }, [sp]);

  const kuitansiHtml = useMemo(() => {
    const n = Number(String(kw.jumlah).replace(/[^\d]/g, "")) || 0;
    return `
      <h1>KUITANSI</h1>
      <p class="rule">No: ${kw.nomor || "-"}</p>
      <table>
        <tr><td style="width:110px">Telah terima dari</td><td>: ${kw.dari || "-"}</td></tr>
        <tr><td>Uang sejumlah</td><td>: Rp ${n.toLocaleString("id-ID")}</td></tr>
        <tr><td></td><td style="font-style:italic">(${terbilang(n)} rupiah)</td></tr>
        <tr><td>Untuk pembayaran</td><td>: ${kw.deskripsi || "-"}</td></tr>
        <tr><td>Tanggal</td><td>: ${kw.tanggal}</td></tr>
      </table>
      <div class="sign">
        <div>Pemberi uang<div class="line">${kw.dari ? "&nbsp;" : "________"}</div></div>
        <div>Penerima,<div class="line">${kw.kepada ? "&nbsp;" : "________"}</div></div>
      </div>
      <p class="foot">Kuitansi ini dicetak via PusatPerizinan.com — template umum, bukan bukti pajak resmi.</p>`;
  }, [kw]);

  function copy(text: string, label: string) {
    navigator.clipboard?.writeText(text).then(() => {
      trackEvent("template_copy", { label });
    }).catch(() => {});
  }

  const TABS: { id: Tab; label: string; icon: typeof ClipboardList }[] = [
    { id: "checklist", label: "Checklist Dokumen", icon: ClipboardList },
    { id: "surat", label: "Surat Pernyataan", icon: FileSignature },
    { id: "kuitansi", label: "Kuitansi Jasa", icon: ReceiptText },
  ];

  return (
    <div>
      {/* Tab bar */}
      <div role="tablist" aria-label="Pilih template" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="h-4 w-4" aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {/* ---------- CHECKLIST ---------- */}
        {tab === "checklist" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="tp-svc">Pilih layanan</Label>
                <select
                  id="tp-svc"
                  value={svcCode}
                  onChange={(e) => {
                    setSvcCode(e.target.value);
                    setChecked({});
                  }}
                  className="mt-1 h-10 w-full rounded-md border bg-card px-3 text-sm"
                >
                  {layananList.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name} ({l.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="tp-biz">Nama usaha (opsional)</Label>
                <Input id="tp-biz" value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="cth: Kopi Kita Sejahtera" className="mt-1" />
              </div>
            </div>
            {svc && (
              <ul className="space-y-1.5 rounded-xl border bg-card p-4">
                {svc.requirements.map((r, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => setChecked({ ...checked, [i]: !checked[i] })}
                      className="flex w-full items-start gap-2 text-left text-sm"
                    >
                      {checked[i] ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                      )}
                      <span className={checked[i] ? "text-muted-foreground line-through" : ""}>{r}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => copy(checklistText, "checklist")} variant="outline" className="rounded-xl font-semibold">
                <Copy className="h-4 w-4" /> Salin Checklist
              </Button>
              <Button onClick={() => printHtml("Checklist Dokumen", `<h1>CHECKLIST DOKUMEN</h1><p class="rule">${svc?.name ?? ""} ${svc ? `(${svc.code})` : ""}${bizName ? ` — ${bizName}` : ""}</p><ul>${(svc?.requirements ?? []).map((r) => `<li>${r}</li>`).join("")}</ul><p class="foot">Dibuat ${today()} via PusatPerizinan.com</p>`)} className="rounded-xl font-semibold">
                <Printer className="h-4 w-4" /> Cetak
              </Button>
            </div>
          </div>
        )}

        {/* ---------- SURAT PERNYATAAN ---------- */}
        {tab === "surat" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="sp-nama">Nama lengkap</Label><Input id="sp-nama" value={sp.nama} onChange={(e) => setSp({ ...sp, nama: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="sp-nik">NIK</Label><Input id="sp-nik" value={sp.nik} onChange={(e) => setSp({ ...sp, nik: e.target.value })} className="mt-1" /></div>
              <div className="sm:col-span-2"><Label htmlFor="sp-alamat">Alamat sesuai KTP</Label><Input id="sp-alamat" value={sp.alamat} onChange={(e) => setSp({ ...sp, alamat: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="sp-usaha">Jenis usaha</Label><Input id="sp-usaha" value={sp.usaha} onChange={(e) => setSp({ ...sp, usaha: e.target.value })} placeholder="cth: kedai kopi & catering rumahan" className="mt-1" /></div>
              <div><Label htmlFor="sp-tempat">Kota penandatanganan</Label><Input id="sp-tempat" value={sp.tempat} onChange={(e) => setSp({ ...sp, tempat: e.target.value })} className="mt-1" /></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => copy(suratText, "surat")} variant="outline" className="rounded-xl font-semibold">
                <Copy className="h-4 w-4" /> Salin Teks
              </Button>
              <Button onClick={() => printHtml("Surat Pernyataan", `<pre style="white-space:pre-wrap;font-family:inherit">${suratText}</pre>`)} className="rounded-xl font-semibold">
                <Printer className="h-4 w-4" /> Cetak
              </Button>
            </div>
          </div>
        )}

        {/* ---------- KUITANSI ---------- */}
        {tab === "kuitansi" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="kw-nomor">Nomor</Label><Input id="kw-nomor" value={kw.nomor} onChange={(e) => setKw({ ...kw, nomor: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="kw-tgl">Tanggal</Label><Input id="kw-tgl" value={kw.tanggal} onChange={(e) => setKw({ ...kw, tanggal: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="kw-dari">Telah terima dari</Label><Input id="kw-dari" value={kw.dari} onChange={(e) => setKw({ ...kw, dari: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="kw-kepada">Penerima</Label><Input id="kw-kepada" value={kw.kepada} onChange={(e) => setKw({ ...kw, kepada: e.target.value })} className="mt-1" /></div>
              <div className="sm:col-span-2"><Label htmlFor="kw-desk">Untuk pembayaran</Label><Input id="kw-desk" value={kw.deskripsi} onChange={(e) => setKw({ ...kw, deskripsi: e.target.value })} className="mt-1" /></div>
              <div><Label htmlFor="kw-jumlah">Jumlah (Rp)</Label><Input id="kw-jumlah" inputMode="numeric" value={kw.jumlah} onChange={(e) => setKw({ ...kw, jumlah: e.target.value })} className="mt-1" /></div>
            </div>
            {Number(String(kw.jumlah).replace(/[^\d]/g, "")) > 0 && (
              <p className="text-xs italic text-muted-foreground">Terbilang: {terbilang(Number(String(kw.jumlah).replace(/[^\d]/g, "")))} rupiah</p>
            )}
            <Button onClick={() => printHtml("Kuitansi", kuitansiHtml)} className="rounded-xl font-semibold">
              <Printer className="h-4 w-4" /> Cetak Kuitansi
            </Button>
          </div>
        )}
      </div>

      <p className="mt-6 flex items-start gap-1.5 rounded-xl border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
        Semua template diproses di perangkatmu — data tidak dikirim ke server. Template ini umum dan gratis; instansi tertentu bisa minta format khusus. Ragu?{" "}
        <Link href="/konsultasi" className="font-semibold text-primary hover:underline">Konsultasi gratis</Link>.
      </p>
    </div>
  );
}
