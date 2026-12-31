"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · TOMBOL CETAK INVOICE (Task 121)
// Pulau client kecil: memanggil dialog cetak browser (pilih
// "Simpan sebagai PDF" untuk mendapat file PDF). Tampil di layar,
// disembunyikan saat mencetak.
// ============================================================

export function InvoicePrintButton() {
  return (
    <Button type="button" onClick={() => window.print()} className="rounded-xl print:hidden">
      <Printer className="h-4 w-4" aria-hidden /> Cetak / Simpan PDF
    </Button>
  );
}
