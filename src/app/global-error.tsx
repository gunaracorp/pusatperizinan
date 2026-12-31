"use client";

// ============================================================
// PUSATPERIZINAN.COM — GLOBAL ERROR (Task 121, v1.86.0)
// Dipakai bila ROOT LAYOUT sendiri gagal — harus membawa <html>
// dan <body>-nya sendiri (kontrak Next.js) dan sengaja tidak
// mengimpor apa pun agar tetap bisa dirender.
// ============================================================

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f5f5f4", color: "#1c1917" }}>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}>
          <div style={{ maxWidth: 480, textAlign: "center", background: "#fff", border: "1px solid #e7e5e4", borderRadius: 16, padding: 32 }}>
            <p style={{ fontSize: 56, fontWeight: 800, margin: 0, color: "#047857" }}>500</p>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: "12px 0 0" }}>Terjadi kesalahan pada situs</h1>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: "#57534e", marginTop: 8 }}>
              Halaman gagal dimuat sesaat. Silakan coba lagi, atau hubungi WhatsApp 0812-6999-9910.
            </p>
            <button
              type="button"
              onClick={reset}
              style={{
                marginTop: 24,
                padding: "10px 20px",
                borderRadius: 12,
                border: 0,
                background: "#047857",
                color: "#fff",
                fontWeight: 800,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Coba lagi
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
