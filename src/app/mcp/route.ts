// ============================================================
// PUSATPERIZINAN.COM — MCP REMOTE ENDPOINT (Streamable HTTP)
// ============================================================
// Task 112 (v1.79.0 "Gerbang"): https://pusatperizinan.com/mcp
// Server MCP READ-ONLY resmi di atas transport "Streamable HTTP"
// spesifikasi Model Context Protocol (JSON-RPC 2.0):
//   POST /mcp  — JSON-RPC: initialize · ping · tools/list · tools/call
//   GET  /mcp  — 405 (server stateless, tidak menawarkan stream SSE)
//   DELETE /mcp — 405 (tanpa sesi yang bisa dihentikan)
//   OPTIONS /mcp — CORS preflight (endpoint publik baca-saja)
//
// Desain (jujur & fail-closed, konsisten Task 109):
//   • Stateless tanpa sesi (Mcp-Session-Id tidak diterbitkan) —
//     setiap POST diproses independen; sederhana & aman untuk
//     server standalone Node tunggal.
//   • Rate limit tier "mcp" via api-rate-limit (per-IP per-menit).
//   • Seluruh tool berasal dari src/lib/mcp/registry.ts — data
//     publik statis yang sama dengan WebMCP in-browser; TIDAK ada
//     tool tulis, TIDAK ada akses DB, TIDAK ada secret.
//   • Respons error selalu JSON-RPC sah: -32700 parse, -32600
//     invalid request (termasuk batch — dihapus spesifikasi
//     2025-06-18), -32601 method not found, -32602 invalid params,
//     -32603 internal.
//   • Notifikasi/Responses saja → 202 Accepted tanpa body
//     (server TIDAK membalas notifikasi — per spesifikasi).
// ============================================================

import {
  MCP_TOOLS,
  MCP_PROTOCOL_LATEST,
  MCP_PROTOCOL_SUPPORTED,
  MCP_SERVER_INFO,
  MCP_INSTRUCTIONS,
  type McpTool,
} from "@/lib/mcp/registry";
import { enforceRateLimit } from "@/lib/api-rate-limit";

export const dynamic = "force-dynamic";

/** Batas ukuran body POST (JSON-RPC tool call paling besar pun <1 KB). */
const MAX_BODY_CHARS = 64_000;

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Max-Age": "86400",
};

type JsonRpcId = string | number | null;
interface JsonRpcRequest {
  jsonrpc: string;
  method: string;
  id?: JsonRpcId;
  params?: unknown;
}

function jsonRpcResult(id: JsonRpcId, result: Record<string, unknown>, protocolVersion?: string): Response {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, result }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(protocolVersion ? { "MCP-Protocol-Version": protocolVersion } : {}),
      ...CORS_HEADERS,
    },
  });
}

function jsonRpcError(id: JsonRpcId, code: number, message: string, status = 200): Response {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } }), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...CORS_HEADERS },
  });
}

/** 202 Accepted — permintaan hanya berisi notifikasi/respons (per spesifikasi). */
function accepted(): Response {
  return new Response(null, { status: 202, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });
}

function methodNotAllowed(): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      id: null,
      error: {
        code: -32603,
        message:
          "Metode tidak didukung: endpoint ini stateless (tanpa stream SSE / sesi). Gunakan POST dengan JSON-RPC 2.0.",
      },
    }),
    {
      status: 405,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        Allow: "POST, OPTIONS",
        ...CORS_HEADERS,
      },
    }
  );
}

/** Negotiation versi protokol — fallback ke versi terbaru yang didukung. */
function negotiateVersion(requested: unknown): string {
  if (typeof requested === "string" && MCP_PROTOCOL_SUPPORTED.includes(requested)) return requested;
  return MCP_PROTOCOL_LATEST;
}

function handleInitialize(id: JsonRpcId, params: unknown): Response {
  const p = (typeof params === "object" && params !== null ? params : {}) as {
    protocolVersion?: unknown;
    clientInfo?: unknown;
  };
  const version = negotiateVersion(p.protocolVersion);
  return jsonRpcResult(
    id,
    {
      protocolVersion: version,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { ...MCP_SERVER_INFO },
      instructions: MCP_INSTRUCTIONS,
    },
    version
  );
}

function toolSummary(tool: McpTool): Record<string, unknown> {
  return { name: tool.name, title: tool.title, description: tool.description, inputSchema: tool.inputSchema };
}

function handleToolsList(id: JsonRpcId): Response {
  return jsonRpcResult(id, { tools: MCP_TOOLS.map(toolSummary) });
}

function handleToolsCall(id: JsonRpcId, params: unknown): Response {
  const p = (typeof params === "object" && params !== null ? params : {}) as {
    name?: unknown;
    arguments?: unknown;
  };
  if (typeof p.name !== "string") {
    return jsonRpcError(id, -32602, "params.name wajib string — nama tool yang akan dipanggil.");
  }
  const tool = MCP_TOOLS.find((t) => t.name === p.name);
  if (!tool) {
    return jsonRpcError(id, -32602, `Tool '${p.name}' tidak ditemukan. Gunakan tools/list untuk daftar yang tersedia.`);
  }
  let output;
  try {
    output = tool.execute(p.arguments);
  } catch (err) {
    // Tool tak boleh menjatuhkan endpoint — kegagalan = tool error sah.
    output = {
      ok: false as const,
      error: err instanceof Error ? err.message : "Eksekusi tool gagal.",
    };
  }
  if (!output.ok) {
    return jsonRpcResult(id, {
      content: [{ type: "text", text: output.error }],
      isError: true,
    });
  }
  return jsonRpcResult(id, {
    content: [{ type: "text", text: JSON.stringify(output.data) }],
    structuredContent: output.data,
    isError: false,
  });
}

export async function POST(req: Request): Promise<Response> {
  // Tier "mcp" — read-only publik; guard anti-abuse per-IP (per menit).
  const guard = enforceRateLimit(req, "/mcp");
  if (guard) return guard;

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return new Response(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Content-Type harus application/json." },
      }),
      { status: 415, headers: { "Content-Type": "application/json; charset=utf-8", ...CORS_HEADERS } }
    );
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS) {
    return jsonRpcError(null, -32600, `Body terlalu besar (maksimum ${MAX_BODY_CHARS} karakter).`, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw || "");
  } catch {
    return jsonRpcError(null, -32700, "JSON tidak valid.", 400);
  }

  // Batching JSON-RPC dihapus spesifikasi MCP 2025-06-18 → tolak rapi.
  if (Array.isArray(parsed)) {
    return jsonRpcError(null, -32600, "Batch JSON-RPC tidak didukung (spesifikasi MCP 2025-06-18).");
  }

  const msg = parsed as Partial<JsonRpcRequest> & Record<string, unknown>;
  if (typeof msg !== "object" || msg === null || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return jsonRpcError(null, -32600, "Bukan JSON-RPC 2.0 yang sah (butuh jsonrpc + method).");
  }

  const hasId = "id" in msg;

  // Notifikasi (tanpa id) & respons client → tidak pernah dibalas isi.
  if (!hasId) {
    return accepted();
  }
  const id: JsonRpcId = (msg.id as JsonRpcId) ?? null;

  switch (msg.method) {
    case "initialize":
      return handleInitialize(id, msg.params);
    case "ping":
      return jsonRpcResult(id, {});
    case "tools/list":
      return handleToolsList(id);
    case "tools/call":
      return handleToolsCall(id, msg.params);
    default:
      return jsonRpcError(id, -32601, `Method '${msg.method}' tidak dikenal. Gunakan initialize/tools/list/tools/call.`);
  }
}

export function GET(): Response {
  return methodNotAllowed();
}

export function DELETE(): Response {
  return methodNotAllowed();
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
