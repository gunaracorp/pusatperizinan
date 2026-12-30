"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import type { MergerKbli, MergerLayanan500 } from "@/lib/katalog-merger";

// ============================================================
// PUSATPERIZINAN.COM — Katalog Merger Browser (Task 75)
// Pencarian union 1.559 KBLI × 500 layanan jasa: tab KBLI/
// Layanan, filter seksi & kategori, tautan hanya ke halaman aktif.
// Task 77 (P1): data berat ±1,3 MB kini diambil on-demand dari
// /api/katalog-merger-data (endpoint statis + cache 1 hari) —
// props RSC dobel dihilangkan, shell halaman tetap SSR penuh.
// ============================================================

const PAGE_SIZE = 60;

const EMPTY_KBLI: MergerKbli[] = [];
const EMPTY_LAYANAN: MergerLayanan500[] = [];

const RISIKO_BADGE: Record<string, string> = {
  rendah: "bg-emerald-500/10 text-emerald-700 border-emerald-500/25",
  "menengah-rendah": "bg-teal-500/10 text-teal-700 border-teal-500/25",
  "menengah-tinggi": "bg-amber-500/10 text-amber-700 border-amber-500/25",
  tinggi: "bg-rose-500/10 text-rose-700 border-rose-500/25",
};

const METODE_LABEL: Record<string, string> = {
  eksplisit: "eksplisit (kode di sumber)",
  "kurasi-repo": "kurasi tim",
  nama: "kandidat nama",
  tematik: "tematik",
};

const fmtRp = (n: number | null | undefined) =>
  n == null ? "" : "Rp " + n.toLocaleString("id-ID");

export function KatalogMergerBrowser({
  seksi,
  kategori,
  slugByCode,
}: {
  seksi: { letter: string; name: string }[];
  kategori: string[];
  slugByCode: Record<string, string>;
}) {
  // P1 (Task 77): data 1.559 × 500 diambil on-demand — skeleton saat memuat.
  const [data, setData] = useState<{ kbli: MergerKbli[]; layanan: MergerLayanan500[] } | null>(null);
  const [tab, setTab] = useState<"kbli" | "layanan">("kbli");
  const [q, setQ] = useState("");
  const [seksiF, setSeksiF] = useState("ALL");
  const [kategoriF, setKategoriF] = useState("ALL");
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    let alive = true;
    fetch("/api/katalog-merger-data")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { kbli: MergerKbli[]; layanan: MergerLayanan500[] }) => {
        if (alive) setData(d);
      })
      .catch(() => {
        if (alive) setData({ kbli: EMPTY_KBLI, layanan: EMPTY_LAYANAN });
      });
    return () => {
      alive = false;
    };
  }, []);

  const kbli = data?.kbli ?? EMPTY_KBLI;
  const layanan = data?.layanan ?? EMPTY_LAYANAN;

  const filteredKbli = useMemo(() => {
    const query = q.trim().toLowerCase();
    return kbli.filter((k) => {
      if (seksiF !== "ALL" && k.seksi !== seksiF) return false;
      if (query && !(`${k.kode} ${k.nama}`.toLowerCase().includes(query))) return false;
      return true;
    });
  }, [kbli, q, seksiF]);

  const filteredLayanan = useMemo(() => {
    const query = q.trim().toLowerCase();
    return layanan.filter((l) => {
      if (seksiF !== "ALL" && !l.seksi.includes(seksiF)) return false;
      if (kategoriF !== "ALL" && l.kategori !== kategoriF) return false;
      if (query && !(`${l.kodeItem} ${l.nama}`.toLowerCase().includes(query))) return false;
      return true;
    });
  }, [layanan, q, seksiF, kategoriF]);

  const rows = tab === "kbli" ? filteredKbli.slice(0, limit) : filteredLayanan.slice(0, limit);
  const total = tab === "kbli" ? filteredKbli.length : filteredLayanan.length;

  return (
    <div className="space-y-5">
      {/* Kontrol */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 max-w-md">
          <Search aria-hidden className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(PAGE_SIZE); }}
            placeholder={tab === "kbli" ? "Cari kode / nama KBLI…" : "Cari kode item / nama layanan…"}
            className="pl-8"
            aria-label="Cari katalog merger"
          />
        </div>
        <Button variant={tab === "kbli" ? "default" : "outline"} size="sm" onClick={() => { setTab("kbli"); setLimit(PAGE_SIZE); }}>
          KBLI 2025 (1.559)
        </Button>
        <Button variant={tab === "layanan" ? "default" : "outline"} size="sm" onClick={() => { setTab("layanan"); setLimit(PAGE_SIZE); }}>
          Layanan Jasa (500)
        </Button>
        <Select value={seksiF} onValueChange={(v) => { setSeksiF(v); setLimit(PAGE_SIZE); }}>
          <SelectTrigger className="w-56" aria-label="Filter seksi KBLI">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Semua seksi (A–U)</SelectItem>
            {seksi.map((s) => (
              <SelectItem key={s.letter} value={s.letter}>{s.letter} — {s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {tab === "layanan" && (
          <Select value={kategoriF} onValueChange={(v) => { setKategoriF(v); setLimit(PAGE_SIZE); }}>
            <SelectTrigger className="w-64" aria-label="Filter kategori layanan">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Semua kategori</SelectItem>
              {kategori.map((k) => (
                <SelectItem key={k} value={k}>{k}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <span className="ml-auto text-sm text-muted-foreground">{total.toLocaleString("id-ID")} hasil</span>
      </div>

      {/* Daftar */}
      {data === null && (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Memuat data katalog merger">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border bg-card p-5 animate-pulse">
              <div className="flex gap-2">
                <div className="h-5 w-20 rounded bg-muted" />
                <div className="h-5 w-16 rounded bg-muted" />
              </div>
              <div className="mt-3 h-4 w-3/4 rounded bg-muted" />
              <div className="mt-2 h-3 w-full rounded bg-muted" />
              <div className="mt-1 h-3 w-1/2 rounded bg-muted" />
            </div>
          ))}
        </div>
      )}
      <div className={data === null ? "hidden" : "grid gap-4 md:grid-cols-2"}>
        {tab === "kbli"
          ? (rows as MergerKbli[]).map((k) => (
              <article key={k.kode} className="flex flex-col rounded-2xl border bg-card p-5">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[11px]">{k.kode}</Badge>
                  <Badge variant="outline" className="text-[11px] text-muted-foreground">
                    Seksi {k.seksi}
                  </Badge>
                  {k.risiko && (
                    <Badge variant="outline" className={`text-[11px] ${RISIKO_BADGE[k.risiko] ?? ""}`}>
                      {k.risiko.replace("-", " ")}
                    </Badge>
                  )}
                </div>
                <h3 className="font-bold leading-snug">{k.nama}</h3>
                <div className="mt-1.5 space-y-1 text-sm">
                  {k.hargaJual != null && (
                    <p className="text-primary font-semibold">Harga jasa mulai {fmtRp(k.hargaJual)}</p>
                  )}
                  {k.izinKhusus && <p className="text-muted-foreground">+ Izin khusus: {k.izinKhusus}</p>}
                </div>
                {k.layanan && k.layanan.length > 0 && (
                  <div className="mt-3 rounded-xl border bg-muted/30 p-3">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Layanan jasa terkait
                    </p>
                    <ul className="space-y-1">
                      {k.layanan.slice(0, 3).map((l) => (
                        <li key={l.kodeItem} className="flex items-center justify-between gap-2 text-sm">
                          <span className="truncate">
                            {l.nama}
                            <span className="ml-1.5 text-[10px] text-muted-foreground">({METODE_LABEL[l.metode] ?? l.metode})</span>
                          </span>
                          {l.hargaDiskon > 0 ? (
                            <span className="shrink-0 text-xs font-semibold text-primary">{fmtRp(l.hargaDiskon)}</span>
                          ) : (
                            <span className="shrink-0 text-xs text-muted-foreground">{fmtRp(l.hargaJasa)}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-auto flex items-center justify-between pt-4">
                  <Link href={`/kbli/${slugByCode[k.kode] ?? k.kode}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                    Detail KBLI <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Halo, saya ingin konsultasi pengurusan usaha KBLI ${k.kode} (${k.nama}).`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Konsultasi gratis
                  </a>
                </div>
              </article>
            ))
          : (rows as MergerLayanan500[]).map((l) => {
              const aktif = l.statusLink === "aktif" && l.slug;
              return (
                <article key={l.kodeItem} className="flex flex-col rounded-2xl border bg-card p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[11px]">{l.kodeItem}</Badge>
                    <Badge variant="outline" className="text-[11px] text-muted-foreground">{l.kategori}</Badge>
                    {l.seksi && (
                      <Badge variant="outline" className="text-[11px] text-muted-foreground">
                        Seksi {l.seksi.split("").join(", ")}
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-bold leading-snug">{l.nama}</h3>
                  <div className="mt-1.5 flex items-baseline gap-2">
                    {l.hargaDiskon > 0 && l.hargaDiskon < l.hargaJasa ? (
                      <>
                        <span className="text-lg font-bold text-primary">{fmtRp(l.hargaDiskon)}</span>
                        <span className="text-sm text-muted-foreground line-through">{fmtRp(l.hargaJasa)}</span>
                      </>
                    ) : (
                      <span className="text-lg font-bold text-primary">{fmtRp(l.hargaJasa)}</span>
                    )}
                  </div>
                  {l.kbli && l.kbli.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      KBLI terpeta: {l.kbli.map((m) => m.kode).join(", ")}
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-4">
                    {aktif ? (
                      <Link href={`/${l.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                        Detail layanan <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <ExternalLink className="h-3 w-3" aria-hidden /> Halaman menyusul
                      </span>
                    )}
                    {l.statusLink === "aktif" && l.slug && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" aria-hidden /> halaman aktif
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
      </div>

      {rows.length < total && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setLimit((x) => x + PAGE_SIZE)}>
            Tampilkan {Math.min(PAGE_SIZE, total - rows.length)} berikutnya ({rows.length}/{total})
          </Button>
        </div>
      )}
      {total === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">Tidak ada hasil — coba kata kunci lain.</p>
      )}
    </div>
  );
}
