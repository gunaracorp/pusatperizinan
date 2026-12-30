// ============================================================
// PUSATPERIZINAN.COM — Server-Side i18n Text Helper (PERF-17)
// ============================================================
// Masalah: 38 dari 40 komponen landing ditandai "use client" HANYA
// karena memanggil useLanguage() (konteks i18n). Akibatnya SELURUH
// beranda (±3.000 baris JSX statis) ikut bundle client, dievaluasi,
// dan di-hydrate → TBT 2.150 ms (PSI mobile 30/12), Script Evaluation
// 2.068 ms, DOM 6.241 node ikut hidrasi.
//
// Solusi: section yang kontennya statis kini SERVER COMPONENT. Teks
// dua bahasa inti (id + en — sudah tersedia server-side via
// TRANSLATIONS_CORE) dirender BERSAMAAN ke HTML, lalu bahasa aktif
// dipilih murni lewat CSS berdasarkan <html data-lang="...">:
//
//   html[data-lang="en"] [data-lang-if="id"]  { display: none }
//   html:not([data-lang="en"]) [data-lang-if="en"] { display: none }
//
// LanguageProvider menyinkronkan data-lang pada <html> setiap bahasa
// berubah (termasuk pemulihan localStorage) — sehingga fitur switcher
// 30 bahasa TETAP UTUH untuk id/en, tanpa satu baris JS pun untuk
// section server. Bahasa non-id/en tetap tampil id di section server
// (komponen client tetap pakai dict on-demand seperti sebelumnya).
//
// Nol hydration, nol JS, nol layout shift — teks dua bahasa hadir
// sejak HTML pertama (justru memperkaya sinyal kata kunci EN di HTML).
// ============================================================

import type { ReactNode } from "react";
import { TRANSLATIONS } from "@/lib/i18n";
import type { Translation } from "@/lib/i18n/types";

export type TKey = keyof Translation;

/** Resolusi nilai kunci untuk satu bahasa — mirip t() provider:
 *  nilai bahasa → fallback id → nama kunci (string kosong = hilang). */
function val(lang: "id" | "en", key: TKey): string {
  const dict = TRANSLATIONS[lang] as Partial<Translation> | undefined;
  const v = dict?.[key];
  if (v && v.trim() !== "") return v;
  const idv = TRANSLATIONS.id?.[key];
  if (idv && idv.trim() !== "") return idv;
  return String(key);
}

/** Nilai string murni untuk attribute (aria-label, title, dsb.).
 *  Attribute memakai teks Indonesia (bahasa kanonikal situs). */
export function tServer(key: TKey, lang: "id" | "en" = "id"): string {
  return val(lang, key);
}

/** <T k="heroSubtitle"/> — teks terjemahan dua bahasa dual-render.
 *  Bila nilai id === en, satu teks polos (tanpa span tambahan). */
export function T({ k }: { k: TKey }) {
  const id = val("id", k);
  const en = val("en", k);
  if (id === en) return <>{id}</>;
  return (
    <>
      <span data-lang-if="id">{id}</span>
      <span data-lang-if="en">{en}</span>
    </>
  );
}

/** <L id={...} en={...}/> — literal inline dua bahasa dual-render
 *  (pengganti pola `lang === "id" ? "..." : "..."` di section server). */
export function L({ id, en }: { id: ReactNode; en?: ReactNode }) {
  if (en === undefined || en === null || en === (id as ReactNode)) {
    return <>{id}</>;
  }
  return (
    <>
      <span data-lang-if="id">{id}</span>
      <span data-lang-if="en">{en}</span>
    </>
  );
}

/** <TR k="blogSub" n="8"/> — dual-render + penggantian placeholder.
 *  Setiap pasangan [k, v] dipakai untuk .replaceAll("{k}", v) pada
 *  nilai terjemahan id & en (dua-duanya di-render bersamaan). */
export function TR({
  k,
  map,
}: {
  k: TKey;
  map: Record<string, string | number>;
}) {
  const apply = (s: string) =>
    Object.entries(map).reduce(
      (acc, [p, v]) => acc.replaceAll(`{${p}}`, String(v)),
      s
    );
  const id = apply(val("id", k));
  const en = apply(val("en", k));
  if (id === en) return <>{id}</>;
  return (
    <>
      <span data-lang-if="id">{id}</span>
      <span data-lang-if="en">{en}</span>
    </>
  );
}
