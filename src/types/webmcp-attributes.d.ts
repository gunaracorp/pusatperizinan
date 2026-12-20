// ============================================================
// PUSATPERIZINAN.COM — Tipe atribut WebMCP (Task 109, v1.76.0)
// ============================================================
// Atribut anotasi form WebMCP (toolname / tooldescription) bukan
// atribut HTML standar, sehingga tipe React menolaknya. Augmentasi
// ini membuat type-check lolos SEMENTARA runtime React tetap
// me-render atribut lowercase apa adanya ke DOM (sesuai konvensi
// anotasi form WebMCP — dibaca agen, diabaikan browser biasa).
//
// PENTING: `import type` di atas menjadikan file ini ES MODULE —
// tanpa itu, `declare module "react"` dianggap deklarasi modul
// BARU yang menimpa seluruh tipe react (useState dkk. "hilang").
// ============================================================

import type { HTMLAttributes } from "react";

declare module "react" {
  interface FormHTMLAttributes<T> extends HTMLAttributes<T> {
    /** Nama tool konseptual untuk agen WebMCP yang mengisi form. */
    toolname?: string;
    /** Deskripsi singkat fungsi form, bahasa manusia, untuk agen. */
    tooldescription?: string;
  }
}
