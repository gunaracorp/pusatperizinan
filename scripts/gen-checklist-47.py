# ============================================================
# PUSATPERIZINAN.COM — GENERATOR BONUS KURSUS EMAIL (Task 97)
# Checklist 47 Izin & Kepatuhan per Sektor (PDF)
# ------------------------------------------------------------
# Sumber item: layanan NYATA di katalog situs (src/lib/
# katalog-lengkap.ts — kode A/B/C/E/F/H/I/J/D/G dst.) — TIDAK ada
# item fiktif. Jalankan dari akar repo:
#   python3 scripts/gen-checklist-47.py
# Output: public/checklist-47-izin.pdf (ditautkan dari email ke-5
# kursus onboarding + /template-dokumen).
# ============================================================

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "checklist-47-izin.pdf")

EMERALD = (0.02, 0.588, 0.412)     # #059669
EMERALD_DARK = (0.027, 0.345, 0.263)
GOLD = (0.961, 0.62, 0.043)        # #f59e0b
INK = (0.11, 0.14, 0.13)
MUTED = (0.42, 0.5, 0.46)
LIGHT = (0.906, 0.941, 0.925)

SECTIONS = [
    ("A. Fondasi Legalitas Badan Usaha", [
        ("NIB (Nomor Induk Berusaha) di OSS-RBA", "Identitas utama usaha — izin bagi KBLI risiko rendah"),
        ("NPWP Badan (DJP)", "Wajib untuk PT, CV, Firma, Yayasan"),
        ("Pengukuhan PKP (DJP)", "Pengusaha Kena Pajak — bila transaksi memenuhi ambang"),
        ("Pendirian PT + SK Menkumham", "Badan hukum terpisah dari pribadi"),
        ("PT Perorangan via OSS", "Pemilik tunggal, tanpa akta notaris (UU Cipta Kerja)"),
        ("Pendirian CV", "Persekutuan 2+ pihak"),
        ("SKT Badan (DJP)", "Surat Keterangan Terdaftar"),
        ("Alamat domisili usaha (virtual office)", "Alamat siap menerima surat instansi"),
    ]),
    ("B. Perdagangan & Perizinan Usaha", [
        ("IUMK (OSS)", "Izin Usaha Mikro Kecil"),
        ("API — Angka Pengenal Importir (OSS)", "Wajib untuk kegiatan impor"),
        ("NIK Bea Cukai (Bea Cukai)", "Nomor Induk Kepabeanan"),
        ("STP Distributor", "Surat Tanda Pendaftaran distribusi barang tertentu"),
        ("STPW Waralaba (Kemendag)", "Sertifikat tanda pendaftaran waralaba"),
        ("IUI — Izin Usaha Industri (OSS)", "Manufaktur berbasis risiko"),
    ]),
    ("C. Kuliner & Produk Pangan/Kosmetik", [
        ("Sertifikat Halal (BPJPH)", "UU No. 33/2014 — kunci akses ritel modern"),
        ("PIRT (Dinkes/Kemenkes)", "Pangan olahan skala kecil & rumahan"),
        ("Izin Edar BPOM MD", "Pangan olahan/suplemen produksi domestik"),
        ("Izin Edar BPOM ML", "Pangan olahan/suplemen impor"),
        ("PKRT (Kemenkes)", "Kosmetik & Perbekalan Kesehatan Rumah Tangga"),
        ("TDG — Obat Tradisional (BPOM)", "Tanda Daftar Golongan obat tradisional"),
        ("Sertifikat Higiene Sanitasi (Dinkes)", "Wajib restoran, katering, cloud kitchen"),
        ("SLH — Laik Hygiene Sanitasi (Dinkes)", "Untuk restoran & hotel"),
    ]),
    ("D. Kesehatan & Farmasi", [
        ("Izin Klinik", "Operasional layanan kesehatan"),
        ("SIA — Surat Izin Apotek", "Mendirikan & menjalankan apotek"),
        ("SIPA — Surat Izin Praktik Apoteker", "Wajib apoteker penanggung jawab"),
        ("PBF — Pedagang Besar Farmasi", "Distribusi produk farmasi"),
        ("IPAK / Izin Edar AKD-AKL", "Penyalur & izin edar alat kesehatan"),
    ]),
    ("E. Konstruksi & Lingkungan", [
        ("SBU + SIUJK (LPJK/LJK)", "Kualifikasi usaha jasa konstruksi — syarat tender"),
        ("PBG — Persetujuan Bangunan Gedung", "Pengganti IMB pasca UU Cipta Kerja"),
        ("SLF — Sertifikat Laik Fungsi", "Kelayakan fungsi bangunan"),
        ("SPPL", "Lingkungan — KBLI risiko rendah"),
        ("UKL-UPL", "Lingkungan — risiko menengah"),
        ("AMDAL", "Lingkungan — kegiatan berdampak penting"),
    ]),
    ("F. Ketenagakerjaan & K3", [
        ("BPJS Ketenagakerjaan & Kesehatan", "Kewajiban seluruh karyawan"),
        ("RPTKA (Kemnaker)", "Dasar legal penggunaan tenaga kerja asing"),
        ("KITAS Investor (Imigrasi)", "Izin tinggal sementara investor"),
        ("Ahli K3 Umum (Kemnaker/BNSP)", "Wajib untuk usaha dengan risiko kerja"),
        ("Izin Proteksi Kebakaran / APAR", "Sistem & alat keselamatan kebakaran gedung"),
    ]),
    ("G. Pariwisata, Haji-Umrah & Travel", [
        ("PPIU (Kemenag)", "Penyelenggara Perjalanan Ibadah Umrah — SISKOP2MI"),
        ("PIHK (Kemenag)", "Penyelenggara Ibadah Haji Khusus (Haji Plus)"),
        ("BPW (Kemenpar)", "Biro Perjalanan Wisata — izin dasar travel"),
        ("TDUP", "Tanda Daftar Usaha Pariwisata"),
        ("Izin Usaha Hotel", "Operasional perhotelan"),
        ("Sertifikasi Tour Leader / Tour Guide", "Pemandu jamaah & wisatawan"),
    ]),
    ("H. Digital, Sertifikasi Mutu & HAKI", [
        ("PSE Terdaftar (Komdigi)", "Sistem elektronik — PP 80/2019 PMSE"),
        ("ISO 9001:2015 (bodi akreditasi)", "Mutu — naikkan kepercayaan korporat"),
        ("Pendaftaran Merek (DJKI)", "Lindungi nama & logo usaha Anda"),
    ]),
]

assert sum(len(items) for _, items in SECTIONS) == 47, "total item harus tepat 47"

W, H = A4
M = 16 * mm
c = canvas.Canvas(OUT, pagesize=A4)
c.setTitle("Checklist 47 Izin & Kepatuhan per Sektor — PusatPerizinan.com")
c.setAuthor("PusatPerizinan.com")

PAGE_NUM = [0]

def header(title):
    PAGE_NUM[0] += 1
    c.setFillColorRGB(*EMERALD)
    c.rect(0, H - 34 * mm, W, 34 * mm, stroke=0, fill=1)
    c.setFillColorRGB(*GOLD)
    c.rect(0, H - 34 * mm, W, 1.6 * mm, stroke=0, fill=1)
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 19)
    c.drawString(M, H - 16 * mm, "Checklist 47 Izin & Kepatuhan per Sektor")
    c.setFont("Helvetica", 9.5)
    c.setFillColorRGB(0.82, 0.98, 0.90)
    c.drawString(M, H - 23 * mm, "Bonus Kursus Perizinan 7 Hari - pusatperizinan.com - Konsultan Perizinan, Perpajakan & Penempatan PMI")
    c.setFont("Helvetica", 8)
    c.drawString(M, H - 28.5 * mm, "Centang yang relevan dengan KBLI usaha Anda - sisanya biarkan. Peta izin spesifik: wa.me/6281269999910 (audit kepatuhan gratis).")
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(M, H - 42 * mm, title)
    c.setFont("Helvetica-Oblique", 8.5)
    c.setFillColorRGB(*MUTED)
    c.drawString(M, H - 47 * mm, "Cara pakai: tandai kolom di bawah untuk izin yang harus disiapkan, lalu urutkan sesuai prioritas usaha Anda.")

def footer():
    c.setFillColorRGB(*LIGHT)
    c.rect(0, 0, W, 16 * mm, stroke=0, fill=1)
    c.setFillColorRGB(*MUTED)
    c.setFont("Helvetica", 7.5)
    c.drawString(M, 9.5 * mm, "PusatPerizinan.com - PT Top Konsultan Internasional - Indonesia Stock Exchange Bldg Tower 2 Lt. 5, SCBD Lot 13, Jakarta Selatan")
    c.drawRightString(W - M, 9.5 * mm, f"Halaman {PAGE_NUM[0]}")

def row(y, name, note):
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(M + 9 * mm, y, name[:64])
    c.setFont("Helvetica", 8.5)
    c.setFillColorRGB(*MUTED)
    c.drawString(M + 9 * mm, y - 4.2 * mm, note[:78])
    c.setStrokeColorRGB(0.62, 0.68, 0.65)
    c.setLineWidth(0.9)
    c.rect(M + 2 * mm, y - 2.6 * mm, 4.6 * mm, 4.6 * mm, stroke=1, fill=0)

# ---- Halaman 1..N ----
header("Pilih izin sesuai KBLI dan level risiko usaha Anda")

y = H - 56 * mm
for si, (sec, items) in enumerate(SECTIONS):
    # judul seksi
    need = 14 * mm + len(items) * 11 * mm
    if y - need < 22 * mm:
        footer()
        c.showPage()
        header(f"Lanjutan: {sec}")
        y = H - 56 * mm
    c.setFillColorRGB(*EMERALD_DARK)
    c.roundRect(M, y - 7 * mm, W - 2 * M, 8.6 * mm, 2 * mm, stroke=0, fill=1)
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 10.5)
    c.drawString(M + 3 * mm, y - 4.4 * mm, f"{sec}  ({len(items)} izin)")
    y -= 12 * mm
    for j, (name, note) in enumerate(items):
        if y < 26 * mm:
            footer()
            c.showPage()
            header(f"Lanjutan: {sec}")
            y = H - 56 * mm
        if j % 2 == 0:
            c.setFillColorRGB(0.965, 0.975, 0.97)
            c.rect(M, y - 8 * mm, W - 2 * M, 10.2 * mm, stroke=0, fill=1)
        row(y - 2 * mm, name, note)
        y -= 11 * mm
    y -= 3 * mm

# penutup di halaman terakhir
if y < 40 * mm:
    footer(); c.showPage(); header("Ringkasan & langkah berikutnya")
    y = H - 56 * mm
c.setFillColorRGB(0.965, 0.94, 0.87)
c.roundRect(M, y - 24 * mm, W - 2 * M, 26 * mm, 3 * mm, stroke=0, fill=1)
c.setFillColorRGB(*INK)
c.setFont("Helvetica-Bold", 11)
c.drawString(M + 4 * mm, y - 4 * mm, "Sudah mencentang? Urutannya seperti ini:")
c.setFont("Helvetica", 9)
c.setFillColorRGB(*MUTED)
c.drawString(M + 4 * mm, y - 10 * mm, "1. Legalitas dasar (A) dulu - tanpa NIB/NPWP, izin sektoral tidak bisa diajukan.")
c.drawString(M + 4 * mm, y - 15 * mm, "2. Izin sektoral & produk (B-G) mengikuti KBLI + lokasi + rencana operasional Anda.")
c.drawString(M + 4 * mm, y - 20 * mm, "3. Kepatuhan rutin (LKPM, SPT, perpanjangan) dipantau berjalan - jangan menunggu ditagih instansi.")

y2 = y - 34 * mm
c.setFillColorRGB(*INK)
c.setFont("Helvetica-Bold", 10)
c.drawString(M, y2, "Butuh peta izin yang spesifik untuk usaha Anda?")
c.setFont("Helvetica", 9)
c.setFillColorRGB(*MUTED)
c.drawString(M, y2 - 5 * mm, "Audit kepatuhan gratis 30 menit via WhatsApp: wa.me/6281269999910 (klik dari situs pusatperizinan.com)")
c.drawString(M, y2 - 10 * mm, "Template dokumen gratis & auto-fill: pusatperizinan.com/template-dokumen - Katalog lengkap: pusatperizinan.com/paket")

footer()
c.save()
size = os.path.getsize(OUT)
print(f"OK: {os.path.abspath(OUT)} ({size:,} bytes) - 47 item, 8 sektor, {PAGE_NUM[0]} halaman")
