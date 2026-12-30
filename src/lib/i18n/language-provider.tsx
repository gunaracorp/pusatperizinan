"use client";

// ============================================================
// PUSATPERIZINAN.COM — Language Provider
// Client-side i18n untuk 30 bahasa: deteksi browser, ?lang= URL,
// localStorage, dukungan RTL (ar/fa/ur/he), fallback id -> key.
// ============================================================

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_LANG, LANG_MAP, type LanguageMeta } from "./languages";
// PERF-01: TRANSLATIONS kini hanya berisi core (id+en); 28 bahasa
// lain diunduh on-demand lewat ensureTranslations() — lihat ./index
import { TRANSLATIONS, ensureTranslations } from "./index";
import type { LangCode, Translation } from "./types";

const STORAGE_KEY = "pp-lang";

export interface LanguageContextValue {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  /** Terjemahan dengan fallback: bahasa aktif -> id -> key */
  t: (key: keyof Translation) => string;
  /** Metadata bahasa aktif */
  meta: LanguageMeta;
  rtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Prioritas bahasa awal: ?lang= URL -> localStorage -> id
 *  PERF-14 (Task 110, koreksi CWV): auto-detect bahasa browser DILEPAS
 *  dari deteksi pasca-mount. Sebelumnya: pengunjung ber-browser EN mendapat
 *  HTML Indonesia lalu SELURUH halaman di-render ulang ke EN setelah
 *  hydration — terukur di PSI 20/12 sebagai CLS 0,183 (ul hero berubah
 *  tinggi), +TBT re-render, dan menggeser kandidat LCP. Kini ganti bahasa
 *  hanya lewat sinyal eksplisit: parameter ?lang= (tautan) atau pilihan
 *  tersimpan (localStorage, ditulis saat user memakai switcher) — fitur
 *  30 bahasa & switcher TETAP UTUH, kunjungan pertama tidak pernah swap. */
function detectInitialLang(): LangCode {
  if (typeof window === "undefined") return DEFAULT_LANG;
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl && LANG_MAP[fromUrl.toLowerCase()]) return fromUrl.toLowerCase() as LangCode;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && LANG_MAP[stored]) return stored as LangCode;
  } catch {
    // localStorage bisa terblokir — abaikan
  }
  return DEFAULT_LANG;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Selalu mulai dari 'id' agar SSR & render pertama client identik (no hydration mismatch)
  const [lang, setLangState] = useState<LangCode>(DEFAULT_LANG);
  // "ready" = deteksi bahasa awal sudah selesai. Persistensi ke localStorage
  // HANYA berjalan setelah ready — kalau tidak, effect mount akan menimpa
  // preferensi tersimpan dengan "id" sebelum deteksi sempat membacanya.
  const [ready, setReady] = useState(false);
  const initializedRef = useRef(false);
  // PERF-01: versi dict — dinaikkan saat paket bahasa on-demand selesai
  // diunduh, sehingga t() (memegang dictVersion di deps) dibuat ulang
  // dan komponen konsumen me-render ulang dengan teks bahasa baru.
  const [dictVersion, bumpDictVersion] = useReducer((n: number) => n + 1, 0);

  // Deteksi bahasa setelah mount (URL -> storage -> browser) via microtask
  // agar setState tidak dipanggil sinkron di dalam effect
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    queueMicrotask(() => {
      setLangState(detectInitialLang());
      setReady(true);
    });
  }, []);

  // PERF-01: unduh paket bahasa aktif bila bukan id/en (id/en statis).
  // ensureTranslations resolve seketika untuk bahasa statis & cache-hit.
  useEffect(() => {
    let cancelled = false;
    void ensureTranslations(lang).then(() => {
      if (!cancelled) bumpDictVersion();
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // Sinkronkan <html lang/dir> + persist setiap kali bahasa berubah
  // (persist di-skip sampai deteksi awal selesai — lihat catatan ready)
  // PERF-17: data-lang ikut disinkronkan — selector CSS [data-lang-if]
  // pada section server component membaca atribut ini (dual-render id+en).
  useEffect(() => {
    const meta = LANG_MAP[lang];
    const root = document.documentElement;
    root.lang = lang;
    root.dir = meta?.rtl ? "rtl" : "ltr";
    root.dataset.lang = lang;
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // abaikan
    }
  }, [lang, ready]);

  const setLang = useCallback((code: LangCode) => {
    // PERF-01: mulai unduh paket bahasa target sejak klik switcher —
    // render ulang teks menyusul begitu dict tiba (fallback id sementara).
    void ensureTranslations(code);
    setLangState(code);
  }, []);

  const t = useCallback(
    (key: keyof Translation): string => {
      // LANGKAH 90 (v1.61.0): nilai string KOSONG ("") diperlakukan sama
      // dengan kunci hilang — tanpa ini, 349 nilai kosong hasil audit
      // menampilkan teks blank di UI. Fallback: nilai bahasa → id → nama kunci.
      const v = (TRANSLATIONS[lang] as Partial<Translation> | undefined)?.[key];
      const id = TRANSLATIONS.id[key];
      return v && v.trim() !== "" ? v : id && id.trim() !== "" ? id : String(key);
    },
    // dictVersion disengaja di deps — t dibuat ulang saat paket bahasa
    // on-demand tiba sehingga komponen konsumen me-render teks baru.
    [lang, dictVersion]
  );

  const value = useMemo<LanguageContextValue>(() => {
    const meta = LANG_MAP[lang] ?? LANG_MAP[DEFAULT_LANG];
    return { lang, setLang, t, meta, rtl: !!meta?.rtl };
  }, [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage harus dipakai di dalam <LanguageProvider>");
  return ctx;
}
