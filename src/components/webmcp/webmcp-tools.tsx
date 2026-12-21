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
//   • Data sumber: src/lib/mcp/registry.ts — SATU SUMBER yang sama
//     dengan endpoint MCP remote /mcp (Task 112) sehingga jawaban
//     browser dan HTTP tidak akan pernah berbeda.
//   • Guard registrasi sekali per load (hot-reload/hydration aman).
// Browser tanpa WebMCP: komponen ini no-op total (nol dampak).
// ============================================================

import { useEffect } from "react";
import { MCP_TOOLS } from "@/lib/mcp/registry";

/** Bentuk minimal navigator.modelContext (proposal WebMCP). */
interface ModelContextLike {
  registerTool?: (tool: {
    name: string;
    description: string;
    inputSchema: object;
    execute: (input: unknown) => unknown;
  }) => void;
}

/** Guard: satu kali registrasi per page-load, idempoten di hot reload. */
let registeredOnce = false;

export function WebMcpTools() {
  useEffect(() => {
    if (registeredOnce) return;
    const modelContext = (navigator as Navigator & { modelContext?: ModelContextLike })
      .modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") return; // graceful no-op
    registeredOnce = true;
    try {
      for (const tool of MCP_TOOLS) {
        modelContext.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          execute: (input: unknown) => tool.execute(input),
        });
      }
    } catch (err) {
      // Registrasi gagal (mis. API berubah) — situs tetap normal; log informatif.
      registeredOnce = false;
      console.warn("[WebMCP] registerTool gagal:", err instanceof Error ? err.message : err);
    }
  }, []);
  return null;
}
