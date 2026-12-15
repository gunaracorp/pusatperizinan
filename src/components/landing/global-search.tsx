"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Package, BookOpen, ShoppingCart, Loader2, CornerDownLeft, Mic, MicOff } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// PUSATPERIZINAN.COM — SEARCH UNIVERSAL DI HEADER (langkah 53 + 88)
// Dialog cmdk (⌘K/Ctrl+K) + tombol di header desktop & mobile.
// Query di-fetch debounced ke /api/search (index memori server:
// paket + 1.500 layanan katalog + 1.559 KBLI, typo-tolerant).
// Voice search (langkah 88): Web Speech API id-ID — 100% client.
// ============================================================

/** Bentuk minimal Web Speech API yang dipakai (tanpa @types eksternal). */
interface SpeechResultLike {
  0: { transcript: string };
  isFinal: boolean;
}
interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((e: { results: { length: number; [i: number]: SpeechResultLike } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => RecognitionLike;

interface SearchItem {
  id: string;
  type: "paket" | "katalog" | "kbli";
  title: string;
  group: string;
  price: number | null;
  url: string;
  hint: string | null;
}

interface SearchResponse {
  ok: boolean;
  total: number;
  tookMs?: number;
  groups?: { paket: SearchItem[]; katalog: SearchItem[]; kbli: SearchItem[] };
}

const POPULAR: { title: string; url: string; type: SearchItem["type"] }[] = [
  { title: "NIB & OSS-RBA", url: "/layanan/nib", type: "katalog" },
  { title: "Pendirian PT", url: "/layanan/pt", type: "katalog" },
  { title: "PT Perorangan", url: "/layanan/pt-perorangan", type: "katalog" },
  { title: "KBLI 2025 — database 1.559 kode", url: "/kbli", type: "kbli" },
  { title: "KepatuhanPRO (langganan bulanan)", url: "/kepatuhan-pro", type: "paket" },
  { title: "Sertifikasi Halal", url: "/layanan/sertifikasi-halal", type: "katalog" },
];

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<SearchResponse | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const router = useRouter();

  // Web Speech API tersedia? (Chrome/Edge/Safari; Firefox belum)
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    setVoiceSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  // ROADMAP-99 langkah 88 — dictation Bahasa Indonesia → isi query.
  const startVoice = useCallback(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    recognitionRef.current?.stop();
    const rec = new Ctor();
    rec.lang = "id-ID";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        setQuery(transcript);
        trackEvent("voice_search", { length: transcript.length });
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  }, []);

  // ⌘K / Ctrl+K membuka dialog (polanya sama dengan situs developer modern).
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Debounced fetch 250 ms.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const q = query.trim();
    if (q.length < 2) {
      setRes(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((j: SearchResponse) => setRes(j.ok ? j : null))
        .catch(() => setRes(null))
        .finally(() => setLoading(false));
    }, 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const go = useCallback(
    (item: { url: string; title: string }) => {
      setOpen(false);
      trackEvent("site_search_click", { title: item.title, destination: item.url });
      router.push(item.url);
    },
    [router]
  );

  const hasGroups = res && res.total > 0;
  const typeIcon = (t: SearchItem["type"]) =>
    t === "paket" ? ShoppingCart : t === "katalog" ? Package : BookOpen;

  function renderGroup(label: string, items: SearchItem[] | undefined) {
    if (!items?.length) return null;
    return (
      <CommandGroup heading={label}>
        {items.map((item) => {
          const Icon = typeIcon(item.type);
          return (
            <CommandItem key={item.id} value={item.id} onSelect={() => go(item)} className="gap-3 py-2.5">
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{item.title}</span>
                {item.hint && <span className="block truncate text-xs text-muted-foreground">{item.hint}</span>}
              </span>
              {item.price != null && (
                <span className="shrink-0 text-xs font-bold text-primary">
                  Rp {item.price.toLocaleString("id-ID")}
                </span>
              )}
              <CornerDownLeft className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden />
            </CommandItem>
          );
        })}
      </CommandGroup>
    );
  }

  return (
    <>
      {/* Trigger desktop — ditempatkan di CTA bar header */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari di seluruh situs (Ctrl+K)"
        className="hidden xl:flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <Search className="h-3.5 w-3.5" aria-hidden />
        Cari…
        <kbd className="rounded border bg-background px-1.5 font-mono text-[10px] font-semibold text-muted-foreground">
          Ctrl K
        </kbd>
      </button>

      {/* Trigger mobile — di samping hamburger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari di seluruh situs"
        className="xl:hidden p-2 rounded-md hover:bg-accent transition-colors"
      >
        <Search className="h-6 w-6" aria-hidden />
      </button>

      {/* Dialog manual (bukan CommandDialog) — shouldFilter={false} karena
          filtering & ranking sudah dilakukan SERVER (/api/search); cmdk
          bawaan menyembunyikan item yang tak cocok dengan input lokal. */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader className="sr-only">
          <DialogTitle>Pencarian Situs</DialogTitle>
          <DialogDescription>Cari layanan, kode KBLI, dan paket di seluruh situs</DialogDescription>
        </DialogHeader>
        <DialogContent className="overflow-hidden p-0 sm:max-w-[560px]">
          {/* ROADMAP-99 langkah 88 — voice search id-ID (Web Speech API) */}
          {voiceSupported && (
            <button
              type="button"
              onClick={startVoice}
              aria-label={listening ? "Mendengarkan — bicara sekarang" : "Cari dengan suara (Bahasa Indonesia)"}
              title={listening ? "Mendengarkan… bicara sekarang" : "Cari dengan suara (id-ID)"}
              className={`absolute right-11 top-2 z-10 rounded-full p-2 transition-colors ${
                listening
                  ? "bg-destructive/10 text-destructive motion-safe:animate-pulse"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
            </button>
          )}
          <Command shouldFilter={false} className="[&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
            <CommandInput
              placeholder="Cari layanan, kode KBLI, paket… (cth: NIB, pendirian PT, sertifikasi halal)"
              value={query}
              onValueChange={setQuery}
            />
            <CommandList className="min-h-[260px]">
              {loading && (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Mencari…
                </div>
              )}
              {!loading && !query && (
                <CommandGroup heading="Paling dicari">
                  {POPULAR.map((p) => (
                    <CommandItem key={p.url} value={p.url} onSelect={() => go(p)} className="gap-3 py-2.5">
                      {(() => {
                        const Icon = typeIcon(p.type);
                        return <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden />;
                      })()}
                      <span className="text-sm font-medium">{p.title}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {!loading && query.trim().length >= 2 && !hasGroups && (
                <CommandEmpty>
                  Tidak ada hasil untuk “{query}”. Coba kata kunci lain — atau konsultasi gratis via WhatsApp.
                </CommandEmpty>
              )}
              {!loading && hasGroups && (
                <>
                  {renderGroup("Paket Siap-Bayar", res!.groups?.paket)}
                  {renderGroup("Layanan Katalog (1.500+)", res!.groups?.katalog)}
                  {renderGroup("Kode KBLI (1.559)", res!.groups?.kbli)}
                  {res!.tookMs != null && (
                    <p className="px-4 py-2 text-center text-[11px] text-muted-foreground">
                      {res!.total} hasil · {res!.tookMs} ms
                    </p>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
