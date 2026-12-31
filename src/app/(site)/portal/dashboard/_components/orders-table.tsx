"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Inbox,
  PackageSearch,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardCard } from "@/components/ui/dashboard-card";
import { BoxProgress } from "@/components/ui/info-box";
import { csvFilename, downloadTextFile, ordersToCsv } from "@/lib/portal/csv";
import { formatWibShort, rupiah } from "@/lib/portal/format";
import { deriveOrderProgress, STAGE_LABEL } from "@/lib/portal/progress";
import { orderDetailPath } from "@/lib/portal/notifications";
import { isAwaitingPayment, matchesOrderFilter, ORDER_FILTERS, type OrderFilter } from "@/lib/portal/status";
import type { PortalOrder } from "@/lib/portal/types";
import { StatusBadge } from "./status-badge";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · TABEL PESANAN (Task 121, v1.86.0)
// Padanan "Data Tables" AdminLTE v4 / Gentelella tables_dynamic:
// tab status, pencarian, rentang tanggal, urut per kolom, halaman,
// dan tombol EKSPOR CSV. Data dikirim dari server sekali (props) —
// penyaringan dilakukan di browser tanpa kueri tambahan.
// ============================================================

type SortKey = "date" | "amount" | "service";
const PER_PAGE = 10;

function isFilter(value: string | null): value is OrderFilter {
  return ORDER_FILTERS.some((f) => f.key === value);
}

function SortButton({ label, active, dir, onClick }: { label: string; active: boolean; dir: "asc" | "desc"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 font-bold hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Urutkan menurut ${label}`}
    >
      {label}
      {active ? (
        dir === "asc" ? <ArrowUp className="h-3.5 w-3.5" aria-hidden /> : <ArrowDown className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <ArrowUpDown className="h-3.5 w-3.5 opacity-50" aria-hidden />
      )}
    </button>
  );
}

export function OrdersTable({ orders }: { orders: PortalOrder[] }) {
  const params = useSearchParams();
  const initial = params.get("status");
  const [filter, setFilter] = useState<OrderFilter>(isFilter(initial) ? initial : "ALL");
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const c = {} as Record<OrderFilter, number>;
    for (const f of ORDER_FILTERS) c[f.key] = orders.filter((o) => matchesOrderFilter(o, f.key)).length;
    return c;
  }, [orders]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Rentang tanggal mengikuti hari WIB (waktu lokal pengunjung Indonesia).
    const fromT = from ? Date.parse(`${from}T00:00:00+07:00`) : NaN;
    const toT = to ? Date.parse(`${to}T23:59:59.999+07:00`) : NaN;
    const dir = sort.dir === "asc" ? 1 : -1;
    return orders
      .filter((o) => matchesOrderFilter(o, filter))
      .filter(
        (o) =>
          !q ||
          o.orderNo.toLowerCase().includes(q) ||
          o.serviceName.toLowerCase().includes(q) ||
          (o.paymentMethod ?? "").toLowerCase().includes(q),
      )
      .filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return (Number.isNaN(fromT) || t >= fromT) && (Number.isNaN(toT) || t <= toT);
      })
      .sort((a, b) => {
        if (sort.key === "date") return (Date.parse(a.createdAt) - Date.parse(b.createdAt)) * dir;
        if (sort.key === "amount") return (a.amount - b.amount) * dir;
        return a.serviceName.localeCompare(b.serviceName, "id") * dir;
      });
  }, [orders, filter, query, from, to, sort]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const pageRows = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const hasFilter = query !== "" || from !== "" || to !== "";

  function toggleSort(key: SortKey) {
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "service" ? "asc" : "desc" },
    );
    setPage(1);
  }

  function exportCsv() {
    downloadTextFile(csvFilename(), ordersToCsv(rows));
  }

  return (
    <DashboardCard
      title="Pesanan"
      subtitle={`${orders.length} pesanan · menampilkan ${rows.length}`}
      icon={<PackageSearch className="h-4 w-4" aria-hidden />}
      actions={
        <Button size="sm" variant="outline" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="h-4 w-4" aria-hidden /> Ekspor CSV ({rows.length})
        </Button>
      }
      bodyClassName="p-0"
    >
      {/* ---------- Alat saring ---------- */}
      <div className="space-y-3 border-b border-border/60 p-4">
        <Tabs value={filter} onValueChange={(v) => { setFilter(v as OrderFilter); setPage(1); }}>
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0">
            {ORDER_FILTERS.map((f) => (
              <TabsTrigger key={f.key} value={f.key} className="rounded-xl px-3 py-1.5 text-xs data-[state=active]:shadow-sm">
                {f.label}
                <span className="ml-1.5 rounded-full bg-muted px-1.5 text-[10px] font-bold tabular-nums text-muted-foreground">{counts[f.key]}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Cari nomor pesanan, layanan, atau metode bayar…"
              className="pl-9"
              aria-label="Cari pesanan"
              type="search"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => { setFrom(e.target.value); setPage(1); }}
              className="w-full lg:w-40"
              aria-label="Dari tanggal"
            />
            <span className="text-muted-foreground" aria-hidden>–</span>
            <Input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => { setTo(e.target.value); setPage(1); }}
              className="w-full lg:w-40"
              aria-label="Sampai tanggal"
            />
            {hasFilter && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => { setQuery(""); setFrom(""); setTo(""); setPage(1); }}
              >
                <X className="h-4 w-4" aria-hidden /> Hapus saringan
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Tabel ---------- */}
      {pageRows.length === 0 ? (
        <div className="px-4 py-14 text-center text-sm text-muted-foreground">
          <Inbox className="mx-auto h-10 w-10 opacity-40" aria-hidden />
          <p className="mt-3 font-bold text-foreground">Tidak ada pesanan yang cocok</p>
          <p className="mt-1">{orders.length === 0 ? "Pesanan dengan nomor WhatsApp ini akan muncul otomatis setelah checkout." : "Coba ubah tab, kata kunci, atau rentang tanggal."}</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. pesanan</TableHead>
              <TableHead aria-sort={sort.key === "date" ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                <SortButton label="Tanggal" active={sort.key === "date"} dir={sort.dir} onClick={() => toggleSort("date")} />
              </TableHead>
              <TableHead aria-sort={sort.key === "service" ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                <SortButton label="Layanan" active={sort.key === "service"} dir={sort.dir} onClick={() => toggleSort("service")} />
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right" aria-sort={sort.key === "amount" ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                <SortButton label="Jumlah" active={sort.key === "amount"} dir={sort.dir} onClick={() => toggleSort("amount")} />
              </TableHead>
              <TableHead>Progres</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.map((o) => {
              const progress = deriveOrderProgress(o);
              const doneSteps = progress.steps.filter((s) => s.state === "done");
              const last = doneSteps[doneSteps.length - 1];
              const stageText = progress.completed
                ? "Selesai"
                : progress.stopped
                  ? "Berhenti"
                  : last
                    ? last.key === "BAYAR"
                      ? "Pembayaran diterima"
                      : (STAGE_LABEL[last.key] ?? last.label)
                    : "Menunggu pembayaran";
              return (
                <TableRow key={o.orderNo}>
                  <TableCell className="whitespace-nowrap">
                    <Link href={orderDetailPath(o.orderNo)} className="font-mono text-xs font-bold text-primary hover:underline">
                      {o.orderNo}
                    </Link>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{formatWibShort(o.createdAt)} WIB</TableCell>
                  <TableCell className="max-w-56">
                    <span className="block truncate font-semibold" title={o.serviceName}>{o.serviceName}</span>
                  </TableCell>
                  <TableCell><StatusBadge status={o.status} /></TableCell>
                  <TableCell className="text-right font-bold whitespace-nowrap tabular-nums">{rupiah(o.amount)}</TableCell>
                  <TableCell className="min-w-36">
                    <p className="text-xs text-muted-foreground">{stageText}</p>
                    <BoxProgress value={progress.percent} tone={progress.completed ? "success" : "primary"} className="mt-1 h-1" />
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="flex flex-nowrap justify-end gap-1">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={orderDetailPath(o.orderNo)}>Detail</Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/portal/dashboard/invoice/${encodeURIComponent(o.orderNo)}`}>Invoice</Link>
                      </Button>
                      {isAwaitingPayment(o) && (
                        <Button asChild size="sm">
                          <Link href={`/payment/${encodeURIComponent(o.orderNo)}`}>
                            <Wallet className="h-3.5 w-3.5" aria-hidden /> Bayar
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {/* ---------- Halaman ---------- */}
      {rows.length > PER_PAGE && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-3 text-xs text-muted-foreground">
          <span>
            Menampilkan {(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, rows.length)} dari {rows.length} pesanan
          </span>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={current <= 1} aria-label="Halaman sebelumnya">
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </Button>
            <span className="px-2 font-bold tabular-nums text-foreground">
              {current} / {totalPages}
            </span>
            <Button size="sm" variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={current >= totalPages} aria-label="Halaman berikutnya">
              <ChevronRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </DashboardCard>
  );
}
