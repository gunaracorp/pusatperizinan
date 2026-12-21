# ============================================================
# PUSATPERIZINAN.COM — GENERATOR E-BOOK LEAD MAGNET (Task 111)
# "Panduan Lengkap Izin Usaha 2026 — Peta Legalitas dari Nol
#  sampai Beroperasi" (PDF)
# ------------------------------------------------------------
# Sumber fakta: 100% dari data situs & regulasi yang sudah
# dirujuk repo — TANPA angka fiktif:
#   • Regulasi: PP 5/2021 (OSS-RBA, LKPM), UU 6/2023 Cipta Kerja,
#     UU 33/2014 JPH (Halal), PP 16/2021 (PBG/SLF), PP 80/2019
#     (PSE), UU HPP (PPh final UMKM 0,5%) — identik dgn
#     src/lib/obligations.ts (kalender kepatuhan Task 100)
#     & halaman FAQ situs.
#   • Harga layanan: server-truth src/lib/pricing.ts (yang sama
#     ditampilkan di /checkout) — dilarang mengarang angka.
# Jalankan dari akar repo:
#   python3 scripts/gen-ebook-panduan-izin.py
# Output: public/download/panduan-izin-usaha-2026.pdf
#   (ditautkan dari /panduan-izin-usaha + footer)
# ============================================================

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "download", "panduan-izin-usaha-2026.pdf")

EMERALD = (0.02, 0.588, 0.412)      # #059669
EMERALD_DARK = (0.027, 0.345, 0.263)
GOLD = (0.961, 0.62, 0.043)         # #f59e0b
INK = (0.11, 0.14, 0.13)
MUTED = (0.42, 0.5, 0.46)
LIGHT = (0.906, 0.941, 0.925)
PAPER = (0.996, 0.998, 0.994)

W, H = A4
M = 18 * mm
CW = W - 2 * M

c = canvas.Canvas(OUT, pagesize=A4)
c.setTitle("Panduan Lengkap Izin Usaha 2026 — PusatPerizinan.com")
c.setAuthor("PusatPerizinan.com")
c.setSubject("Peta legalitas usaha Indonesia: OSS-RBA, NIB, KBLI, izin sektoral, kewajiban pasca-terbit, kalender kepatuhan")

PAGE = [0]

# ------------------------------------------------------------
# util
# ------------------------------------------------------------

def footer():
    PAGE[0] += 1
    c.setFillColorRGB(*MUTED)
    c.setFont("Helvetica", 7.5)
    c.drawString(M, 10 * mm, "Panduan Lengkap Izin Usaha 2026 — PusatPerizinan.com")
    c.drawRightString(W - M, 10 * mm, f"Hal. {PAGE[0]}")
    c.setFillColorRGB(*GOLD)
    c.rect(0, 12.2 * mm, W, 0.8 * mm, stroke=0, fill=1)


def h1(num, title, sub):
    """Kepala bab — dipanggil di awal halaman bab."""
    footer()
    c.setFillColorRGB(*PAPER)
    c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColorRGB(*EMERALD)
    c.rect(0, H - 42 * mm, W, 42 * mm, stroke=0, fill=1)
    c.setFillColorRGB(*GOLD)
    c.rect(0, H - 42 * mm, W, 1.6 * mm, stroke=0, fill=1)
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica", 10)
    c.drawString(M, H - 12 * mm, f"BAB {num}")
    c.setFont("Helvetica-Bold", 21)
    c.drawString(M, H - 21.5 * mm, title)
    c.setFont("Helvetica", 9.5)
    c.setFillColorRGB(0.84, 0.97, 0.90)
    c.drawString(M, H - 28 * mm, sub)
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica", 9.5)
    c.drawString(M, H - 37 * mm, "pusatperizinan.com — Konsultan Perizinan, Perpajakan & Penempatan PMI")
    return H - 52 * mm


def para(y, text, size=9.8, lead=14.5, color=INK, font="Helvetica"):
    c.setFillColorRGB(*color)
    c.setFont(font, size)
    for line in simpleSplit(text, font, size, CW):
        c.drawString(M, y, line)
        y -= lead
    return y


def para_justify(y, text, size=9.8, lead=14.8):
    """Paragraf dengan jarak antarkata merata (perataan penuh manual)."""
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica", size)
    lines = simpleSplit(text, "Helvetica", size, CW)
    for i, line in enumerate(lines):
        if i < len(lines) - 1 and " " in line:
            words = line.split(" ")
            gaps = len(words) - 1
            natural = c.stringWidth(line, "Helvetica", size)
            extra = (CW - natural) / gaps if gaps else 0
            x = M
            for w in words:
                c.drawString(x, y, w)
                x += c.stringWidth(w, "Helvetica", size) + extra
        else:
            c.drawString(M, y, line)
        y -= lead
    return y


def bullets(y, items, size=9.8, lead=14.2, gap=4.5):
    for it in items:
        c.setFillColorRGB(*EMERALD)
        c.setFont("Helvetica-Bold", size)
        c.drawString(M + 2, y, "•")
        c.setFillColorRGB(*INK)
        c.setFont("Helvetica", size)
        for j, line in enumerate(simpleSplit(it, "Helvetica", size, CW - 6 * mm)):
            c.drawString(M + 6 * mm, y, line)
            y -= lead
        y -= gap
    return y


def box(y, title, text, accent=GOLD):
    """Kotak sorotan."""
    c.setFont("Helvetica-Bold", 10)
    tw = c.stringWidth(title, "Helvetica-Bold", 10)
    c.setFont("Helvetica", 9.8)
    inner = simpleSplit(text, "Helvetica", 9.8, CW - 12 * mm)
    bh = 11 * mm + len(inner) * 13.5
    c.setFillColorRGB(0.976, 0.988, 0.972)
    c.setStrokeColorRGB(*LIGHT)
    c.roundRect(M, y - bh, CW, bh, 3 * mm, stroke=1, fill=1)
    c.setFillColorRGB(*accent)
    c.rect(M, y - bh, 2.4 * mm, bh, stroke=0, fill=1)
    c.setFillColorRGB(*EMERALD_DARK)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(M + 8 * mm, y - 8 * mm, title)
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica", 9.8)
    yy = y - 8 * mm - 13.5
    for line in inner:
        c.drawString(M + 8 * mm, yy, line)
        yy -= 13.5
    return y - bh - 6 * mm


def table(y, cols, rows, widths, header_fill=EMERALD):
    """Tabel sederhana bergaya situs."""
    c.setFillColorRGB(*header_fill)
    c.rect(M, y - 7 * mm, CW, 7 * mm, stroke=0, fill=1)
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 8.8)
    x = M + 3 * mm
    for i, col in enumerate(cols):
        c.drawString(x, y - 4.8 * mm, col)
        x += widths[i]
    y -= 7 * mm
    for r, row in enumerate(rows):
        rh = 6 * mm
        for cell in row:
            c.setFont("Helvetica", 8.8)
            if c.stringWidth(cell, "Helvetica", 8.8) > max(widths[r and 0 or 0], 0) or True:
                pass
        # tinggi baris mengikuti sel terpanjang
        linecounts = []
        for i, cell in enumerate(row):
            inner = simpleSplit(cell, "Helvetica", 8.8, widths[i] - 5 * mm)
            linecounts.append(len(inner))
        rh = max(6 * mm, max(linecounts) * 4.4 * mm)
        if r % 2 == 0:
            c.setFillColorRGB(0.962, 0.978, 0.965)
        else:
            c.setFillColorRGB(0.996, 0.998, 0.994)
        c.rect(M, y - rh, CW, rh, stroke=0, fill=1)
        c.setFillColorRGB(*INK)
        x = M + 3 * mm
        for i, cell in enumerate(row):
            c.setFont("Helvetica-Bold" if i == 0 else "Helvetica", 8.8)
            yy = y - 4.6 * mm
            for line in simpleSplit(cell, "Helvetica", 8.8, widths[i] - 5 * mm):
                c.drawString(x, yy, line)
                yy -= 4.4 * mm
            x += widths[i]
        y -= rh
        c.setStrokeColorRGB(*LIGHT)
        c.setLineWidth(0.4)
        c.line(M, y, M + CW, y)
    return y - 4 * mm


def newpage():
    c.showPage()


# ------------------------------------------------------------
# SAMPUL
# ------------------------------------------------------------
c.setFillColorRGB(*EMERALD_DARK)
c.rect(0, 0, W, H, stroke=0, fill=1)
c.setFillColorRGB(*EMERALD)
c.rect(0, H * 0.42, W, H * 0.58, stroke=0, fill=1)
c.setFillColorRGB(*GOLD)
c.rect(0, H * 0.42, W, 2 * mm, stroke=0, fill=1)

c.setFillColorRGB(*GOLD)
c.setFont("Helvetica-Bold", 11)
c.drawString(M, H - 55 * mm, "E-BOOK GRATIS — EDISI 2026")
c.setFillColorRGB(1, 1, 1)
c.setFont("Helvetica-Bold", 30)
for i, line in enumerate(["Panduan Lengkap", "Izin Usaha"]):
    c.drawString(M, H - 75 * mm - i * 13 * mm, line)
c.setFont("Helvetica", 14)
c.setFillColorRGB(0.85, 0.97, 0.90)
c.drawString(M, H - 106 * mm, "Peta Legalitas dari Nol sampai Beroperasi")

c.setFillColorRGB(*EMERALD_DARK)
c.setFont("Helvetica", 10.5)
qy = H * 0.42 - 20 * mm
for line in [
    "OSS-RBA & NIB  •  KBLI berbasis risiko  •  Bentuk badan usaha",
    "Izin sektoral (Halal, BPOM/PIRT, PBG/SLF, PSE, PPIU, ekspor-impor)",
    "Kewajiban pasca-terbit  •  Kalender kepatuhan  •  FAQ 12 pertanyaan",
]:
    c.drawString(M, qy, line)
    qy -= 6.5 * mm

c.setFillColorRGB(1, 1, 1)
c.setFont("Helvetica-Bold", 13)
c.drawString(M, 58 * mm, "PusatPerizinan.com")
c.setFont("Helvetica", 9)
c.drawString(M, 52 * mm, "Konsultan Perizinan, Perpajakan & Penempatan PMI #1 Indonesia")
c.setFont("Helvetica", 8.5)
c.setFillColorRGB(0.75, 0.93, 0.84)
c.drawString(M, 45 * mm, "Sumber angka & aturan di e-book ini konsisten dengan halaman resmi situs (server-truth).")
c.drawString(M, 40.5 * mm, "Bukan nasihat hukum — regulasi dapat berubah; selalu cek kanal resmi sebelum keputusan.")
newpage()

# ------------------------------------------------------------
# CARA PAKAI
# ------------------------------------------------------------
footer()
c.setFillColorRGB(*PAPER)
c.rect(0, 0, W, H, stroke=0, fill=1)
y = H - M
c.setFillColorRGB(*EMERALD)
c.setFont("Helvetica-Bold", 18)
c.drawString(M, y, "Cara Pakai E-Book Ini")
y -= 10 * mm
y = para_justify(y, "E-book ini adalah peta lengkap legalitas usaha di Indonesia untuk pemula sekaligus pemilik usaha yang sedang naik kelas. Setiap bab ditulis berdiri sendiri: baca dari awal bila Anda masih tahap nol, atau langsung lompat ke bab yang relevan bila usaha sudah jalan.")
y -= 3 * mm
y = bullets(y, [
    "Bab 1-2: pahami kerangka aturan (OSS-RBA) dan pilih bentuk badan usaha yang tepat.",
    "Bab 3-4: urutan praktis mengurus izin — dari KBLI sampai izin sektoral per industri.",
    "Bab 5-6: kewajiban rutin setelah izin terbit, plus biaya & waktu yang realistis.",
    "Bab 7-8: kesalahan paling mahal yang harus dihindari dan kalender kepatuhan tahunan.",
    "Bab 9: jawaban 12 pertanyaan yang paling sering ditanyakan klien kami.",
])
y -= 4 * mm
y = box(y, "Satu aturan emas",
    "Legalitas bukan lomba menumpuk izin — tapi menautkan KBLI, lokasi, dan kegiatan usaha yang BENAR-BENAR dijalankan. Ketiga hal itu yang menentukan izin apa saja yang wajib Anda punya, dan kewajiban rutin apa saja yang mengikutinya.")
y -= 4 * mm
y = para(y, "Seluruh angka harga layanan di e-book ini diambil langsung dari harga resmi yang tampil di pusatperizinan.com (sumber server), sehingga saat Anda memutuskan memesan, tidak ada perbedaan angka.", size=9, color=MUTED)
y -= 8 * mm

# Daftar isi
c.setFillColorRGB(*EMERALD_DARK)
c.setFont("Helvetica-Bold", 14)
c.drawString(M, y, "Daftar Isi")
y -= 9 * mm
toc = [
    ("Bab 1", "Peta Besar: OSS-RBA & Prinsip Berbasis Risiko"),
    ("Bab 2", "Memilih Bentuk Badan Usaha yang Tepat"),
    ("Bab 3", "Langkah demi Langkah: dari KBLI ke NIB"),
    ("Bab 4", "Izin Sektoral Paling Umum per Industri"),
    ("Bab 5", "Kewajiban Pasca-Terbit yang Sering Lupa"),
    ("Bab 6", "Biaya & Waktu Realistis (Harga Server-Truth)"),
    ("Bab 7", "9 Kesalahan Paling Mahal"),
    ("Bab 8", "Kalender Kepatuhan Tahunan"),
    ("Bab 9", "FAQ — 12 Pertanyaan Paling Sering Ditanyakan"),
]
for kode, judul in toc:
    c.setFillColorRGB(*EMERALD)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(M, y, kode)
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica", 10)
    c.drawString(M + 16 * mm, y, judul)
    y -= 6.6 * mm
newpage()

# ------------------------------------------------------------
# BAB 1 — OSS-RBA
# ------------------------------------------------------------
y = h1(1, "Peta Besar: OSS-RBA & Berbasis Risiko", "Kerangka satu pintu perizinan usaha pasca-UU Cipta Kerja")
y = para_justify(y, "Sejak UU Cipta Kerja diberlakukan, perizinan berusaha di Indonesia berpindah ke satu pintu: OSS-RBA (Online Single Submission — Risk Based Approach), diatur PP No. 5 Tahun 2021. Seluruh pemilik usaha — perseorangan, PT Perorangan, CV, PT, sampai badan hukum lainnya — mendaftar lewat oss.go.id dan menerima NIB (Nomor Induk Berusaha).")
y -= 2 * mm
y = para_justify(y, "Prinsip utamanya berbasis risiko: kegiatan usaha Anda (dinyatakan lewat kode KBLI) diklasifikasikan ke tingkat risiko rendah, menengah rendah, menengah tinggi, atau tinggi. Tingkat risiko menentukan dokumen apa saja yang wajib Anda penuhi sebelum beroperasi:")
y = bullets(y, [
    "Risiko rendah — cukup NIB. NIB itu sendiri sudah berlaku sebagai izin usaha.",
    "Risiko menengah — NIB + sertifikat standar (SS) yang menuntut pemenuhan standar tertentu (kesehatan, keamanan, lingkungan).",
    "Risiko tinggi — NIB + izin (persetujuan) dari kementerian/lembaga terkait sebelum boleh beroperasi.",
])
y -= 2 * mm
y = para_justify(y, "Karena itu langkah paling menentukan dalam seluruh proses adalah memilih KBLI yang benar. KBLI salah → izin salah → kewajiban rutin salah. NIB juga berfungsi sebagai identitas utama usaha: berlaku sebagai NPWP bila pemilik sudah punya NPWP pribadi, dan menjadi syarat dasar untuk membuka rekening bank atas nama usaha, mendaftar marketplace, serta mengurus izin turunan.")
y = box(y, "NIB bukan sekadar nomor",
    "Untuk KBLI risiko rendah, NIB berlaku LANGSUNG sebagai izin usaha. Artinya sebagian besar usaha kecil sudah legal beroperasi begitu NIB terbit — asal lokasi & standar bangunan (PBG/SLF) serta syarat sektoral lain dipenuhi.")
y = box(y, "Yang paling sering salah",
    "Memilih KBLI hanya berdasar nama yang mirip, tanpa membaca cakupan resminya. Satu kegiatan usaha yang sama bisa butuh lebih dari satu KBLI (mis. produksi + penjualan langsung). Konsultasikan peta KBLI sebelum mendaftar — bukan setelah NIB terbit.", accent=EMERALD)
newpage()

# ------------------------------------------------------------
# BAB 2 — BENTUK BADAN USAHA
# ------------------------------------------------------------
y = h1(2, "Memilih Bentuk Badan Usaha", "Perseorangan, PT Perorangan, CV/Firma, PT — mana yang cocok?")
y = para_justify(y, "Bentuk badan usaha menentukan perlindungan hukum, kredibilitas di mata bank & investor, dan cara Anda dikenakan pajak. UU Cipta Kerja memperkenalkan PT Perorangan — badan hukum tanpa akta notaris & tanpa modal minimum — sehingga pemilik tunggal kini bisa naik kelas tanpa biaya pendirian besar.")
y -= 2 * mm
y = table(y,
    ["Bentuk", "Cocok untuk", "Karakter utama"],
    [
        ["Perseorangan", "Usaha kecil, freelance, reseller", "Cepat & murah (NIB/UMK); tanggung jawab menempel ke pribadi"],
        ["PT Perorangan", "Pemilik tunggal yang butuh badan hukum", "Tanpa notaris & modal minimum; terpisah dari pribadi; via OSS"],
        ["CV / Firma", "Usaha keluarga / kemitraan 2+ pihak", "Persekutuan; diakui bank & leasing; akta notaris"],
        ["PT (Perseroan)", "Skala besar, tender, investor", "Kredibel & terpisah penuh; akta + SK Kemenkumham"],
    ],
    [30 * mm, 62 * mm, 84 * mm],
)
y -= 3 * mm
y = para_justify(y, "Pertanyaan praktisnya bukan \u201cmana yang paling bergengsi\u201d, tapi:")
y = bullets(y, [
    "Berapa jumlah pemilik sekarang, dan apakah akan bertambah dalam 1-2 tahun ke depan?",
    "Apakah usaha perlu tender pengadaan, kredit bank berjadwal, atau investor? PT hampir selalu syaratnya.",
    "Seberapa besar risiko tanggung jawab usaha (utang, klaim produk) terhadap harta pribadi?",
    "Apakah omzet & transaksi sudah memicu kewajiban pajak korporat vs pajak orang pribadi?",
])
y -= 2 * mm
y = para_justify(y, "Tanda-tanda waktunya naik kelas: omzet stabil di atas ambang PPh final UMKM, butuh SBU untuk tender, mengaku nama asing (PT/PMA), atau ingin memisahkan harta pribadi dari risiko usaha. Migrasi bentuk usaha yang matang lebih murah daripada menambal kelemahan struktur yang salah.")
newpage()

# ------------------------------------------------------------
# BAB 3 — KBLI → NIB
# ------------------------------------------------------------
y = h1(3, "Langkah demi Langkah: dari KBLI ke NIB", "Urutan praktis pendaftaran via OSS-RBA")
y = para_justify(y, "Urutan pendaftaran yang benar hemat waktu dua kali lipat dibanding proses acak. Berikut alur yang kami jalani ribuan kali untuk klien:")
y = bullets(y, [
    "1. Petakan kegiatan usaha ke KBLI 2025 — utama + pendukung, cocokkan cakupan resmi tiap kode.",
    "2. Siapkan akun: NIK dan NPWP pemilik (atau akun badan hukum bila sudah punya akta).",
    "3. Daftar & buat NIB di OSS-RBA (oss.go.id) — pilih skala usaha (UMK/non-UMK) & KBLI yang dipetakan.",
    "4. NIB terbit → berlaku sebagai izin usaha utk KBLI risiko rendah + berfungsi ganda dengan NPWP.",
    "5. Urus sertifikat standar / izin sektoral sesuai risiko & lokasi (Bab 4).",
    "6. Rapikan fondasi tempat usaha: PBG/SLF untuk bangunan, alamat domisili, standar sektor (higiene, K3).",
    "7. Baru operasional penuh: buka rekening usaha, daftar marketplace, kontrak B2B.",
])
y -= 2 * mm
y = box(y, "Estimasi waktu yang realistis",
    "NIB & OSS-RBA beres 1 hari kerja bila data pemilik & KBLI sudah bersih. Pendirian PT 3-7 hari kerja (akta + SK Kemenkumham). Izin sektoral bervariasi — Sertifikasi Halal 14-30 hari, Izin Edar BPOM & PIRT 30-60 hari, tergantung kelengkapan dokumen awal.")
y = box(y, "Dokumen yang wajib siap sebelum mulai",
    "KTP + NPWP pemilik, alamat usaha yang bisa diverifikasi (bukan cuman titip nama), nomor WhatsApp aktif atas nama pemilik, dan data kegiatan usaha yang jujur (apa yang benar-benar diproduksi/diperdagangkan/dilayani).")
newpage()

# ------------------------------------------------------------
# BAB 4 — IZIN SEKTORAL
# ------------------------------------------------------------
y = h1(4, "Izin Sektoral Paling Umum", "Per industri — daftar yang benar-benar wajib di 2026")
y = para_justify(y, "Setelah NIB, izin berikutnya ditentukan sektor & kegiatan. Berikut peta singkat sektor yang paling sering diminta klien (daftar lengkap 47 item per sektor tersedia di checklist gratis kami):")
y = table(y,
    ["Sektor", "Izin utama", "Catatan kunci"],
    [
        ["Pangan & kosmetik", "Halal (BPJPH), PIRT, BPOM MD/ML, PKRT", "Halal kini wajib bertahap utk produk F&B (UU 33/2014)"],
        ["Kesehatan & farmasi", "Izin klinik, SIA/SIPA, PBF, izin edar AKD/AKL", "Apoteker penanggung jawab wajib utk apotek"],
        ["Konstruksi", "SBU + SIUJK, PBG, SLF", "PBG menggantikan IMB (PP 16/2021); SBU syarat tender"],
        ["Digital & platform", "PSE Terdaftar (Komdigi)", "PP 80/2019 — wajib bagi PMSE & penyelenggara sistem elektronik"],
        ["Ekspor-impor", "API (OSS), NIK Bea Cukai", "Pilih API-U/API-M sesuai jenis barang"],
        ["Pariwisata & ibadah", "PPIU, PIHK, BPW/TDUP, sertifikasi pendamping", "SISKOP2MI utk pelaporan perjalanan jamaah"],
        ["Manufaktur", "IUI (OSS), persetujuan lingkungan", "SPPL / UKL-UPL / AMDAL sesuai tingkat dampak"],
        ["HAKI & mutu", "Merek (DJKI), ISO 9001 dst.", "Merek didaftarkan sebelum produk viral, bukan sesudah"],
    ],
    [34 * mm, 62 * mm, 80 * mm],
)
y -= 3 * mm
y = para_justify(y, "Aturan memilihnya sederhana: ikuti KEGIATAN nyata, bukan sekadar bidang. Restoran butuh higiene sanitasi + halal (bila produk F&B); toko online yang menjual kosmetik impot perlu PKRT & izin edar; klinik gigi beda kewajibannya dengan klinik umum. Ketika satu usaha berdiri di dua sektor, ambil kewajiban gabungan yang paling ketat.")
y = box(y, "Lingkungan: tiga pintu",
    "SPPL untuk kegiatan risiko rendah, UKL-UPL untuk menengah, AMDAL untuk kegiatan berdampak penting. Lokasi (kawasan industri vs permukiman) ikut menentukan jalur — jangan tanda tangan sewa gedung sebelum cek kecocokan zonasi.", accent=EMERALD)
newpage()

# ------------------------------------------------------------
# BAB 5 — KEWAJIBAN PASCA-TERBIT
# ------------------------------------------------------------
y = h1(5, "Kewajiban Pasca-Terbit yang Sering Lupa", "Izin terbit bukan garis akhir — ini ronde kedua")
y = para_justify(y, "Di titik ini hampir semua pemilik usaha berhenti — dan justru di sini denda bermulai. Setelah izin terbit, tiga kelompok kewajiban rutin ikut menyala:")
y = bullets(y, [
    "LKPM (Laporan Kegiatan Penanaman Modal) — wajib setiap periode bagi seluruh usaha ber-NIB (PP 5/2021). FIX 2026 — Peraturan BKPM 5/2024: UMK mikro & kecil SEMESTERAN, s.d. 20 Januari & 20 Juli. UMK menengah, besar & pengusaha non-UMK: TRIWULANAN, s.d. tgl 10 di Jan/Apr/Jul/Okt.",
    "Kewajiban pajak — setor & lapor sesuai masa (detail di Bab 8): PPh final UMKM 0,5%, PPN bila PKP, PPh 21 untuk karyawan, SPT tahunan.",
    "Kewajiban ketenagakerjaan & lingkungan — BPJS Kesehatan & Ketenagakerjaan untuk seluruh karyawan, kelengkapan K3 sesuai risiko, dan komitmen lingkungan pada sertifikat standar Anda.",
])
y -= 2 * mm
y = para_justify(y, "Yang paling sering mengejutkan pemilik baru: LKPM bolong bukan masalah kecil. Di sisi pajak, PPh Final UMKM berlaku bagi usaha dengan omzet di bawah Rp4,8 miliar per tahun (UU HPP) — tarif 0,5% dari omzet, disetor paling lambat tgl 15 bulan berikutnya. Bila transaksi Anda memenuhi ambang PPN, pengukuhan PKP wajib diurus — jangan tunggu ada yang menagih faktur pajak.")
y = box(y, "Pemicu sanksi paling umum",
    "Tidak mengisi LKPM berurutan, setor PPh final melewati tgl 15, tidak lapor SPT masa PPN sampai akhir bulan, dan karyawan berjalan tanpa BPJS. Semua ini bisa dicegah satu-dua jam per bulan dengan kalender kepatuhan (Bab 8) atau admin KepatuhanPRO.")
newpage()

# ------------------------------------------------------------
# BAB 6 — BIAYA & WAKTU (SERVER-TRUTH)
# ------------------------------------------------------------
y = h1(6, "Biaya & Waktu Realistis", "Harga jasa resmi pusatperizinan.com (server-truth)")
y = para_justify(y, "Angka di tabel ini persis sama dengan yang tampil di halaman checkout situs — bukan estimasi marketing. Harga jasa menampilkan harga promo saat e-book ini dirilis ( harga normal tercantum di situs):")
y = table(y,
    ["Layanan", "Estimasi proses", "Harga mulai"],
    [
        ["NIB & OSS-RBA", "1 hari kerja", "Rp 455.000"],
        ["Paket UMKM: NIB + SS + NPWP", "1-2 hari kerja", "Rp 845.000"],
        ["Pendirian PT Perorangan", "1-2 hari kerja", "Rp 650.000"],
        ["Pendirian CV & Firma", "2-3 hari kerja", "Rp 1.950.000"],
        ["Pendirian PT (Perseroan)", "3-7 hari kerja", "Rp 4.550.000"],
        ["Sertifikasi Halal", "14-30 hari", "Rp 1.560.000"],
        ["Izin Edar BPOM & PIRT", "30-60 hari", "Rp 3.250.000"],
        ["Konsultasi Perizinan 30 menit", "≤ 24 jam penjadwalan", "Rp 128.700"],
    ],
    [66 * mm, 44 * mm, 66 * mm],
)
y -= 3 * mm
y = para_justify(y, "Dua catatan jujur soal angka: pertama, harga jasa ≠ biaya resmi pemerintah — biaya retibusi/panen/kursus (mis. sertifikasi halal) dibayar terpisah sesuai tarif instansi dan kelengkapan usaha Anda; kedua, estimasi waktu adalah proses murni setelah dokumen lengkap — dokumen yang bolong-bolong adalah penyebab utama proses melar.")
y = box(y, "Anggaran realistis pemula F&B rumahan",
    "NIB (455rb) + Sertifikasi Halal (1,56jt) + PIRT/BPOM sesuai produk (mulai 3,25jt utk izin edar lengkap) — total di bawah Rp6 juta, usaha kuliner sudah legal untuk masuk marketplace, ritel modern, dan tender kecil.", accent=EMERALD)
newpage()

# ------------------------------------------------------------
# BAB 7 — 9 KESALAHAN
# ------------------------------------------------------------
y = h1(7, "9 Kesalahan Paling Mahal", "Pelajaran dari ribuan kasus klien")
y = bullets(y, [
    "KBLI asal mirip — akibatnya izin yang terbit tidak mengikat kegiatan nyata; harus re-registrasi dari nol.",
    "NIB terus dipakai setelah skala usaha melebihi klaim awal — sanksi administratif saat ketahuan audit.",
    "Sewa tempat sebelum cek zonasi & PBG/SLF — usaha tidak bisa beroperasi legal di lokasi itu.",
    "Halal disiapkan setelah produk masuk ritel modern — padahal syaratnya diminta saat onboarding supplier.",
    "LKPM dianggap opsional — riwayat laporan kosong menutup akses program & menyulitkan kredit bank.",
    "PKP ditunda sampai omzet besar — faktur pajak terbalik, rekan B2B komplain, denda berjalan.",
    "Karyawan tanpa BPJS & dokumen K3 — satu kecelakaan kecil bisa memakan seluruh margin tahunan.",
    "Merek didaftarkan setelah produk viral — nama aman sendiri justru diklaim pihak lain.",
    "Mengurus sendiri di tengah kesibukan operasional — proses berbulan-bulan; klien kami biasanya menyerahkan ke tim agar fokus jualan.",
])
y -= 3 * mm
y = para_justify(y, "Pola dari kesembilan kesalahan itu sama: semuanya murah dicegah di awal, mahal dibenahi setelah terjadi. Audit kepatuhan satu kali (gratis di kami — sinyal WA di halaman terakhir) memetakan posisi Anda sekarang dan urutan prioritas penyelesaiannya.")
newpage()

# ------------------------------------------------------------
# BAB 8 — KALENDER KEPATUHAN
# ------------------------------------------------------------
y = h1(8, "Kalender Kepatuhan Tahunan", "Tenggat pasti — konsisten dengan reminder WhatsApp bulanan kami")
y = table(y,
    ["Kewajiban", "Jatuh tempo", "Dasar"],
    [
        ["LKPM triwulanan (menengah, besar & non-UMK)", "s.d. tgl 10 Jan / Apr / Jul / Okt", "PP 5/2021 + BKPM 5/2024"],
        ["LKPM semesteran (UMK mikro & kecil)", "s.d. tgl 20 Januari & 20 Juli", "PP 5/2021 + BKPM 5/2024"],
        ["Setor PPh 21 / 23 / 4(2)", "±10 hari kerja setelah akhir masa", "UU PPh & peraturan DJP"],
        ["SPT Masa PPh", "±20 hari kerja setelah akhir masa", "UU PPh & peraturan DJP"],
        ["SPT Masa PPN", "s.d. akhir bulan berikutnya", "UU PPN"],
        ["Setor PPh Final UMKM 0,5%", "tgl 15 bulan berikutnya", "UU HPP"],
        ["BPJS Kesehatan", "tgl 15", "Peraturan 1/2014"],
        ["SPT Tahunan Orang Pribadi", "31 Maret", "UU PPh"],
        ["SPT Tahunan Badan", "30 April", "UU PPh"],
    ],
    [72 * mm, 56 * mm, 48 * mm],
)
y -= 3 * mm
y = para_justify(y, "Catatan jujur: tenggat \u201c±hari kerja\u201d dihitung Senin-Jumat tanpa menyusun daftar libur nasional — cek kalender DJP untuk bulan berjalan. Kalender ini yang otomatis dikirim ke WhatsApp klien KepatuhanPRO setiap awal bulan: daftar kewajiban bulan itu lengkap dengan tanggal konkret, bukan pengingat generik.")
y = box(y, "Sistem yang menahan diri sendiri",
    "Pemilik usaha produktif tidak menandai kalender manual — mereka memindahkan tanggung jawabnya ke sistem: reminder WA bulanan + admin yang menagih dokumen + laporan yang terkirim otomatis. Itulah inti layanan KepatuhanPRO kami (mulai Rp648.700/bulan).")
newpage()

# ------------------------------------------------------------
# BAB 9 — FAQ
# ------------------------------------------------------------
y = h1(9, "FAQ — 12 Pertanyaan Paling Sering Ditanyakan", "Jawaban singkat & jujur dari praktik harian")
faqs = [
    ("Apakah NIB saja cukup untuk buka usaha?", "Untuk KBLI risiko rendah — ya, NIB berlaku sebagai izin usaha. Tambahan yang tetap wajib: PBG/SLF untuk bangunan dan syarat sektoral bila kegiatan Anda masuk kategori tertentu."),
    ("Apakah wajib pakai jasa konsultan?", "Tidak wajib. Wajibnya kesabaran & ketelitian; banyak pemilik memilih jasa karena prosesnya memakan waktu kerja dan satu kesalahan KBLI mengulang semuanya."),
    ("Berapa lama NIB terbit?", "Bersih data = 1 hari kerja. Yang membuat lama biasanya dokumen pemilik atau alamat usaha yang tidak tuntas."),
    ("PT Perorangan bisa upgrade jadi PT biasa?", "Strukturnya berbeda. Praktisnya: usaha berkembang ke multi-pemilik/investor → langsung pendirian PT (Perseroan)."),
    ("Apakah virtual office legal untuk alamat usaha?", "Legal untuk domisili & menerima surat, dengan catatan sesuai ketentuan kantor virtual — sebagian izin (mis. pangan) tetap menuntut alamat produksi nyata."),
    ("Halal wajib atau tidak?", "Produk F&B terhitung wajib halal bertahap menurut UU JPH — menuju kewajiban penuh untuk produk yang dipasarkan di Indonesia. Memulai sekarang lebih murah daripada mengejar tenggat."),
    ("PIRT atau BPOM?", "PIRT untuk pangan olahan skala kecil (jarak produksi terbatas); BPOM MD/ML untuk distribusi lebih luas, suplemen, dan impor."),
    ("Kapan harus PKP?", "Bila peredaran/omzet memenuhi ambang PPN — pengukuhan diurus, faktur pajak jalan, dan pembukuan disiplin sejak itu."),
    ("LKPM apa yang harus diisi?", "Ringkasan kegiatan usaha & investasi per periode via OSS-RBA. Mikro/kecil semesteran (20 Jan & 20 Jul), menengah ke atas triwulanan (10 Jan/Apr/Jul/Okt) — Peraturan BKPM 5/2024."),
    ("Usaha online/PSE juga perlu izin?", "Penyelenggara sistem elektronik & PMSE wajib terdaftar sebagai PSE (PP 80/2019). Toko di marketplace umumnya dijalankan di bawah registrasi marketplace — tapi usaha Anda sendiri tetap butuh NIB + KBLI yang benar."),
    ("Bagaimana untuk usaha ekspor-impor?", "API dari OSS + NIK Bea Cukai; pilih API-U (barang umum) atau API-M (produsen)."),
    ("Kalau izin sudah terbit, apakah perlu dipantau?", "Perlu — LKPM, pajak, BPJS, dan pembaruan sertifikat berjalan terus. Itulah alasan kalender kepatuhan Bab 8 ada."),
]
for q, a in faqs:
    c.setFillColorRGB(*EMERALD_DARK)
    c.setFont("Helvetica-Bold", 10.2)
    for line in simpleSplit(q, "Helvetica-Bold", 10.2, CW - 6 * mm):
        c.drawString(M + 6 * mm, y, line)
        y -= 5.4 * mm
    y -= 1 * mm
    y = para_justify(y, a, size=9.4, lead=13.6)
    y -= 5 * mm
    if y < 26 * mm:
        footer()
        newpage()
        c.setFillColorRGB(*PAPER)
        c.rect(0, 0, W, H, stroke=0, fill=1)
        y = H - M

# ------------------------------------------------------------
# PENUTUP — CTA
# ------------------------------------------------------------
footer()
c.setFillColorRGB(*EMERALD)
c.rect(0, 0, W, H, stroke=0, fill=1)
c.setFillColorRGB(*EMERALD_DARK)
c.rect(0, H * 0.58, W, H * 0.42, stroke=0, fill=1)
c.setFillColorRGB(*GOLD)
c.rect(0, H * 0.58, W, 1.6 * mm, stroke=0, fill=1)

c.setFillColorRGB(1, 1, 1)
c.setFont("Helvetica-Bold", 24)
c.drawString(M, H - 34 * mm, "Anda sudah punya peta lengkapnya.")
c.setFont("Helvetica", 12)
c.setFillColorRGB(0.9, 0.98, 0.93)
c.drawString(M, H - 43 * mm, "Langkah berikutnya: jalankan, atau serahkan ke tim yang mengurusi ribuan izin setiap tahun.")

c.setFillColorRGB(*INK)
c.setFont("Helvetica", 11.5)
steps = [
    "1. Audit kepatuhan gratis — kirim pesan WhatsApp, kami petakan posisi legal usaha Anda hari ini.",
    "2. Pilih layanan di pusatperizinan.com — harga server-truth, garansi 100% bila gagal karena kesalahan proses kami.",
    "3. Pantau progres — lacak pesanan publik /lacak?no=INV-… + portal klien satu akun semua layanan.",
    "4. Biarkan kalender bekerja — reminder kewajiban bulanan sampai SPT tahunan, tanpa Anda hafalkan tanggal.",
]
sy = H * 0.58 - 16 * mm
for s in steps:
    for line in simpleSplit(s, "Helvetica", 11.5, CW - 8 * mm):
        c.drawString(M + 4 * mm, sy, line)
        sy -= 6.4 * mm
    sy -= 2.5 * mm

c.setFillColorRGB(1, 1, 1)
c.setFont("Helvetica-Bold", 15)
c.drawString(M, sy - 6 * mm, "pusatperizinan.com")
c.setFont("Helvetica", 10.5)
c.drawString(M, sy - 14 * mm, "WhatsApp: 0812-6999-9910 (audit kepatuhan gratis)  •  info@pusatperizinan.com")
c.setFont("Helvetica", 8.5)
c.setFillColorRGB(0.72, 0.88, 0.80)
c.drawString(M, 16 * mm, "© 2026 PusatPerizinan.com — E-book edisi 2026. Regulasi dapat berubah; selalu cek kanal resmi instansi sebelum keputusan hukum.")
c.showPage()

os.makedirs(os.path.dirname(OUT), exist_ok=True)
c.save()
size = os.path.getsize(OUT)
print(f"OK — {OUT} ({size/1024:.0f} KB, {PAGE[0]} halaman)")
