"use client";

// ============================================================
// PUSATPERIZINAN.COM — Browser Katalog v5 (Task 103, v1.71.0)
// "Jelajah Layanan" — pilih KATEGORI & PROVINSI + pencarian
// ============================================================
// Permintaan owner: menu layanan harus memungkinkan pengunjung
// memilih LOKASI & KATEGORI untuk menemukan 2.306 layanan baru
// (kode PP-XXXX). Komponen ini adalah mesin jelajahnya:
//
//  · Muatan awal RINGAN: hanya 24 item unggulan nasional sebagai
//    props RSC (SEO + LCP aman). Data slim ±400 KB TIDAK ikut bundle —
//    diambil on-demand dari /api/katalog-v5 saat interaksi pertama
//    (poli katalog-merger-data v1.46.0).
//  · Pencarian debounced 250 ms + filter kategori (26) + lokasi
//    (38 provinsi + Nasional) + sort (populer/murah/mahal/nama).
//  · Batch 24 + tombol "Muat lagi" (pola KatalogV3Browser).
//  · Animasi compositor-only (hover translate/opacity), hormat
//    prefers-reduced-motion via aturan globals.css global.
//  · A11y: label tiap kontrol, aria-live status, target sentuh 44px,
//    state kosong dgn reset, state error dgn coba lagi.
// ============================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  V5KategoriHub,
  V5LokasiHub,
  V5SlimItem,
} from "@/lib/katalog-v5-hubs";

const fmtIdr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const BATCH = 24;

const SORTS = [
  { id: "populer", label: "Urutan Katalog" },
  { id: "murah", label: "Harga Terendah" },
  { id: "mahal", label: "Harga Tertinggi" },
  { id: "nama", label: "Nama A–Z" },
] as const;

type SortId = (typeof SORTS)[number]["id"];

// Cache modul: satu fetch per sesi halaman — navigasi SPA tidak
// memicu ulang unduhan (browser cache immutable + cache memori).
let slimCache: V5SlimItem[] | null = null;
let slimPromise: Promise<V5SlimItem[]> | null = null;

async function fetchSlim(): Promise<V5SlimItem[]> {
  if (slimCache) return slimCache;
  if (!slimPromise) {
    slimPromise = fetch("/api/katalog-v5", { cache: "force-cache" })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<V5SlimItem[]>;
      })
      .then((d) => {
        slimCache = d;
        return d;
      })
      .catch((err) => {
        slimPromise = null; // izinkan retry
        throw err;
      });
  }
  return slimPromise;
}

interface Props {
  /** 24 layanan unggulan nasional — tampil sebelum data slim termuat. */
  initial: V5SlimItem[];
  /** Kategori (folder, name, count) untuk select + label badge — dinamis dari data. */
  kategori: V5KategoriHub[];
  /** 39 lokasi (slug, provinsi, count) untuk select. */
  lokasi: V5LokasiHub[];
  /** Total halaman katalog (2.306) utk copy status. */
  total: number;
}

export function KatalogV5Browser({ initial, kategori, lokasi, total }: Props) {
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [kat, setKat] = useState<string>("all");
  const [lok, setLok] = useState<string>("all");
  const [sort, setSort] = useState<SortId>("populer");
  const [data, setData] = useState<V5SlimItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(BATCH);

  // Debounce ketikan → pencarian (250 ms).
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  const ensureData = useCallback(() => {
    if (data || loading) return;
    setLoading(true);
    setError(null);
    fetchSlim()
      .then(setData)
      .catch(() => setError("Katalog gagal dimuat — periksa koneksi lalu coba lagi."))
      .finally(() => setLoading(false));
  }, [data, loading]);

  // Interaksi apa pun (cari / pilih filter / ganti urutan) memuat data penuh.
  useEffect(() => {
    if (debouncedQ.trim() || kat !== "all" || lok !== "all" || sort !== "populer") {
      ensureData();
    }
  }, [debouncedQ, kat, lok, sort, ensureData]);

  const kategoriName = useMemo(
    () => new Map(kategori.map((k) => [k.folder, k.name])),
    [kategori],
  );
  const lokasiBySlug = useMemo(
    () => new Map(lokasi.map((l) => [l.slug, l])),
    [lokasi],
  );

  const results: V5SlimItem[] | null = useMemo(() => {
    if (!data) return null;
    const needle = debouncedQ.trim().toLowerCase();
    let list = data;
    if (kat !== "all") list = list.filter((i) => i.c === kat);
    if (lok !== "all") {
      const hub = lokasiBySlug.get(lok);
      if (hub) {
        list = hub.provinsi === null
          ? list.filter((i) => i.p === null)
          : list.filter((i) => i.p === hub.provinsi);
      }
    }
    if (needle) {
      list = list.filter(
        (i) =>
          i.n.toLowerCase().includes(needle) ||
          (i.k ?? "").toLowerCase().includes(needle),
      );
    }
    switch (sort) {
      case "murah":
        list = [...list].sort((a, b) => a.h - b.h);
        break;
      case "mahal":
        list = [...list].sort((a, b) => b.h - a.h);
        break;
      case "nama":
        list = [...list].sort((a, b) => a.n.localeCompare(b.n, "id"));
        break;
      default:
        break; // "populer" — urutan katalog asli (stabil)
    }
    return list;
  }, [data, debouncedQ, kat, lok, sort, lokasiBySlug]);

  const reset = () => {
    setQ("");
    setKat("all");
    setLok("all");
    setSort("populer");
    setShown(BATCH);
  };

  const activeFilter = debouncedQ.trim() || kat !== "all" || lok !== "all";

  return (
    <div>
      {/* Kontrol jelajah */}
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto_auto] sm:grid-cols-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={ensureData}
            placeholder="Cari layanan… (mis. NIB, halal, PT)"
            className="pl-9 h-11"
            aria-label="Cari layanan di katalog PP"
          />
        </div>
        <select
          value={kat}
          onChange={(e) => {
            setKat(e.target.value);
            setShown(BATCH);
            ensureData();
          }}
          aria-label="Pilih kategori layanan"
          className="h-11 rounded-lg border bg-card px-3 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary"
        >
          <option value="all">Semua Kategori ({kategori.length})</option>
          {kategori.map((k) => (
            <option key={k.folder} value={k.folder}>
              {k.name} ({k.count})
            </option>
          ))}
        </select>
        <select
          value={lok}
          onChange={(e) => {
            setLok(e.target.value);
            setShown(BATCH);
            ensureData();
          }}
          aria-label="Pilih lokasi provinsi layanan"
          className="h-11 rounded-lg border bg-card px-3 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary"
        >
          <option value="all">Semua Lokasi (38 provinsi + Nasional)</option>
          {lokasi.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.name} ({l.count})
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as SortId);
            ensureData();
          }}
          aria-label="Urutkan hasil"
          className="h-11 rounded-lg border bg-card px-3 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:border-primary/40 focus-visible:border-primary"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Status hasil */}
      <p className="mt-4 text-sm text-muted-foreground" role="status" aria-live="polite">
        {!data && !loading && !error && (
          <>
            Menampilkan <strong className="text-foreground">{initial.length}</strong> layanan
            unggulan dari <strong className="text-foreground">{total.toLocaleString("id-ID")}</strong> — ketik pencarian
            atau pilih kategori/provinsi untuk menjelajah semuanya.
          </>
        )}
        {loading && <>Memuat katalog lengkap…</>}
        {error && <span className="text-destructive">{error}</span>}
        {data && results && (
          <>
            Menampilkan{" "}
            <strong className="text-foreground">
              {Math.min(shown, results.length).toLocaleString("id-ID")}
            </strong>{" "}
            dari <strong className="text-foreground">{results.length.toLocaleString("id-ID")}</strong> layanan
            {debouncedQ.trim() && <> untuk “{debouncedQ.trim()}”</>}
            {kat !== "all" && <> · kategori {kategoriName.get(kat) ?? kat}</>}
            {lok !== "all" && <> · lokasi {lokasiBySlug.get(lok)?.name ?? lok}</>}
            {results.length === 0 && activeFilter && <> — coba longgarkan filter.</>}
          </>
        )}
      </p>

      {/* Grid hasil */}
      {!data && !loading && !error && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {initial.map((item) => (
            <ResultCard key={item.s} item={item} kategoriName={kategoriName} featured />
          ))}
        </div>
      )}

      {loading && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[132px] rounded-xl border bg-card p-4">
              <div className="h-4 w-24 rounded bg-muted animate-pulse" />
              <div className="mt-3 h-4 w-3/4 rounded bg-muted animate-pulse" />
              <div className="mt-2 h-3 w-1/2 rounded bg-muted animate-pulse" />
              <div className="mt-4 h-3 w-2/3 rounded bg-muted animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {data && results && results.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.slice(0, shown).map((item) => (
            <ResultCard key={item.s} item={item} kategoriName={kategoriName} />
          ))}
        </div>
      )}

      {/* Muat lagi */}
      {data && results && shown < results.length && (
        <div className="mt-6 text-center">
          <Button
            variant="outline"
            onClick={() => setShown((s) => s + BATCH)}
            className="min-h-[44px] rounded-full px-6 font-semibold"
          >
            Muat lagi — {Math.min(BATCH, results.length - shown)} layanan berikutnya
            ({(results.length - shown).toLocaleString("id-ID")} tersisa)
          </Button>
        </div>
      )}

      {/* Kosong */}
      {data && results && results.length === 0 && (
        <div className="mt-4 rounded-xl border border-dashed p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Tidak ada layanan yang cocok dengan kombinasi pencarian & filter ini.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={reset}>
            Reset pencarian & filter
          </Button>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="mt-4 text-center">
          <Button variant="outline" size="sm" onClick={ensureData}>
            Coba muat ulang
          </Button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------
// Kartu hasil — design menyatu dgn CatalogBrowser & HubPage
// ------------------------------------------------------------

function ResultCard({
  item,
  kategoriName,
  featured = false,
}: {
  item: V5SlimItem;
  kategoriName: Map<string, string>;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/layanan/${item.s}`}
      className={cn(
        "group flex flex-col rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md",
        featured && "border-primary/40 bg-primary/[0.03]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Badge variant="secondary" className="text-[10px] uppercase tracking-wide shrink-0">
          {kategoriName.get(item.c) ?? item.c}
        </Badge>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground shrink-0">
          <MapPin className="h-3 w-3" aria-hidden />
          {item.p ?? "Nasional"}
        </span>
      </div>
      <h3 className="mt-2.5 font-semibold leading-snug group-hover:text-primary transition-colors">
        {item.n}
      </h3>
      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{item.k ?? ""}</p>
      <div className="mt-auto flex items-center justify-between pt-3 text-xs">
        <span className="font-semibold text-primary">Mulai {fmtIdr.format(item.h)}</span>
        <span className="inline-flex items-center gap-1 text-muted-foreground group-hover:text-primary transition-colors">
          {featured && <Sparkles className="h-3 w-3 text-gold" aria-hidden />}
          Detail <ArrowRight className="h-3 w-3" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
