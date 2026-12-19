#!/usr/bin/env python3
# ============================================================
# PUSATPERIZINAN.COM — PARSER KATALOG v5 (Excel 2.337 baris → 2.306 HTML)
# ============================================================
# Migrasi konten halaman-layanan/*.html (statis, desain lama navy-teal)
# menjadi dataset JSON terstruktur untuk halaman Next.js TypeScript
# dengan design system situs (emerald/gold oklch + shadcn).
#
# Sumber struktur: halaman HTML dihasilkan generator 18 blok (B01-B18)
# dengan penanda komentar <!-- B04 --> .. <!-- B17 -->, satu JSON-LD
# @graph (Organization + BreadcrumbList + Service + FAQPage), kartu
# harga (.price-card: ribbon/p-old/p-new/p-basis), tabel syarat &
# termasuk/terpisah, timeline ol.tl, FAQ <details>, dan komentar
# ASSUMPTIONS.
#
# Output:
#   src/content/katalog-v5/<folder>/<slug>.json  (2.306 file konten penuh)
#   src/content/katalog-v5/index.json            (indeks slim untuk resolver)
#
# Regenerasi: python3 scripts/parse-katalog-v5.py
# ============================================================

import json
import os
import re
import sys
import unicodedata
from html import unescape

from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "halaman-layanan")
OUT_DIR = os.path.join(ROOT, "src", "content", "katalog-v5")
INDEX_PATH = os.path.join(OUT_DIR, "index.json")
MANIFEST = os.path.join(SRC_DIR, "hasil-produksi.csv")

SITE = "https://www.pusatperizinan.com"


def clean_text(s: str) -> str:
    """Rapikan whitespace hasil ekstraksi DOM (SVG/indent tidak ikut)."""
    s = unescape(s or "")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def cell_text(td: Tag) -> str:
    """Teks sel tabel; ikon SVG centang/silang dihilangkan, sisakan teks."""
    for svg in td.find_all("svg"):
        svg.decompose()
    return clean_text(td.get_text(" ", strip=True))


def parse_jsonld(soup: BeautifulSoup) -> dict:
    tag = soup.find("script", attrs={"type": "application/ld+json"})
    if not tag:
        return {}
    try:
        data = json.loads(tag.string or "")
    except (json.JSONDecodeError, TypeError):
        return {}
    graph = data.get("@graph", [data])
    by_type: dict = {}
    for node in graph:
        t = node.get("@type")
        if t and t not in by_type:
            by_type[t] = node
    return by_type


SECTION_MAP = [
    ("Apa Itu", "tentang"),
    ("Untuk Siapa", "untuk-siapa"),
    ("Dasar Regulasi", "regulasi"),
    ("Panduan Memilih KBLI", "kbli"),
    ("Syarat", "syarat"),
    ("Alur Proses", "alur"),
    ("Yang Anda Terima", "deliverables"),
    ("Harga", "harga"),
    ("Estimasi Waktu", "estimasi"),
    ("Kenapa Memilih", "keunggulan"),
    ("FAQ", "faq"),
    ("Mulai", "cta"),
    ("Layanan Terkait", "terkait"),
]


def section_id(h2_text: str) -> str | None:
    for prefix, sid in SECTION_MAP:
        if h2_text.startswith(prefix):
            return sid
    return None


def extract_cards(container: Tag) -> list[dict]:
    cards = []
    for card in container.select(".card"):
        h3 = card.find("h3")
        p = card.find("p")
        ico = card.select_one(".ico")
        if ico:
            ico.extract()
        cards.append({
            "t": clean_text(h3.get_text(" ", strip=True)) if h3 else "",
            "d": clean_text(p.get_text(" ", strip=True)) if p else "",
        })
    return cards


def extract_steps(container: Tag) -> list[dict]:
    steps = []
    for li in container.select("ol.tl > li"):
        h3 = li.find("h3")
        p = li.find("p")
        tags = [clean_text(t.get_text(" ", strip=True)) for t in li.select(".meta .tag")]
        steps.append({
            "t": clean_text(h3.get_text(" ", strip=True)) if h3 else "",
            "d": clean_text(p.get_text(" ", strip=True)) if p else "",
            "tags": tags,
        })
    return steps


def extract_table(tbl: Tag) -> dict:
    head = [cell_text(th) for th in tbl.select("thead th")]
    rows = []
    for tr in tbl.select("tbody tr"):
        rows.append([cell_text(td) for td in tr.find_all("td")])
    return {"head": head, "rows": rows}


def parse_section(sec: Tag) -> dict | None:
    """Ekstraksi generik satu <section>: semua jenis konten yang ada."""
    h2 = sec.find("h2")
    if not h2:
        return None
    h2_text = clean_text(h2.get_text(" ", strip=True))
    sid = section_id(h2_text)
    if not sid:
        return None

    out: dict = {"id": sid, "h2": h2_text, "lead": None, "paras": [],
                 "cards": [], "steps": [], "table": None, "chips": [], "list": []}

    lead = sec.select_one("p.sec-lead")
    if lead:
        out["lead"] = clean_text(lead.get_text(" ", strip=True))

    # Paragraf isi: p langsung di .wrap, bukan sec-lead/disc/dalam kartu/tabel
    wrap = sec.select_one(".wrap") or sec
    for p in wrap.find_all("p", recursive=True):
        classes = p.get("class") or []
        if "sec-lead" in classes or "disc" in classes:
            continue
        if p.find_parent(["td", "li", ".card"]) or p.find_parent(class_="price-card"):
            continue
        txt = clean_text(p.get_text(" ", strip=True))
        if txt and txt not in out["paras"]:
            out["paras"].append(txt)

    out["cards"] = extract_cards(sec)
    out["steps"] = extract_steps(sec)

    tbl = sec.find("table")
    if tbl:
        out["table"] = extract_table(tbl)

    for chip in sec.select(".chips .chip, span.chip"):
        t = clean_text(chip.get_text(" ", strip=True))
        if t:
            out["chips"].append(t)

    # ol polos (CTA 3 langkah) — bukan timeline
    if sid == "cta":
        for li in sec.select("ol > li"):
            t = clean_text(li.get_text(" ", strip=True))
            if t:
                out["list"].append(t)

    return out


def parse_price_card(sec: Tag) -> dict:
    info: dict = {"ribbon": None, "priceOld": None, "price": None,
                  "priceBasis": None, "termasuk": [], "terpisah": [], "disclaimers": []}
    pc = sec.select_one(".price-card")
    if pc:
        rib = pc.select_one(".ribbon")
        old = pc.select_one(".p-old")
        new = pc.select_one(".p-new")
        basis = pc.select_one(".p-basis")
        if rib:
            info["ribbon"] = clean_text(rib.get_text())
        if old:
            info["priceOld"] = clean_text(old.get_text())
        if new:
            info["price"] = clean_text(new.get_text())
        if basis:
            info["priceBasis"] = clean_text(basis.get_text())
    for p in sec.select("p.disc"):
        info["disclaimers"].append(clean_text(p.get_text(" ", strip=True)))
    tbl = sec.find("table")
    if tbl:
        for tr in tbl.select("tbody tr"):
            tds = tr.find_all("td")
            if len(tds) != 2:
                continue
            komponen = cell_text(tds[0])
            status = cell_text(tds[1]).lower()
            if "termasuk" in status:
                info["termasuk"].append(komponen)
            elif "terpisah" in status:
                info["terpisah"].append(komponen)
    return info


def parse_faq(sec: Tag) -> list[dict]:
    faq = []
    for det in sec.find_all("details"):
        summ = det.find("summary")
        body = det.find("div") or det.find("p")
        q = clean_text(summ.get_text(" ", strip=True)) if summ else ""
        a = clean_text(body.get_text(" ", strip=True)) if body else ""
        if q and a:
            faq.append({"q": q, "a": a})
    return faq


def parse_related(sec: Tag) -> tuple[list[dict], str | None]:
    links = []
    for a in sec.select(".rel a[href]"):
        tag_span = a.find("span")
        tag_txt = clean_text(tag_span.get_text()) if tag_span else ""
        if tag_span:
            tag_span.extract()
        t = clean_text(a.get_text(" ", strip=True))
        u = a.get("href", "")
        if t and u:
            if u.startswith(SITE):
                u = u[len(SITE):] or "/"
            links.append({"t": t, "u": u, "tag": tag_txt})
    region = None
    ps = [p for p in sec.find_all("p") if not (p.get("class") and "disc" in p.get("class"))]
    if ps:
        region = clean_text(ps[-1].get_text(" ", strip=True)) or None
    return links, region


def parse_stats(soup: BeautifulSoup) -> list[dict]:
    stats = []
    wrap = soup.select_one(".stats")
    if not wrap:
        return stats
    for st in wrap.select(".stat"):
        h3 = st.find("h3")
        p = st.find("p")
        stats.append({
            "t": clean_text(h3.get_text(" ", strip=True)) if h3 else "",
            "d": clean_text(p.get_text(" ", strip=True)) if p else "",
        })
    return stats


def parse_hero(soup: BeautifulSoup) -> dict:
    hero = soup.select_one("section.hero") or soup
    kicker = hero.select_one(".kicker")
    h1 = soup.find("h1") or hero.find("h1")
    val = hero.select_one(".val, p.val")
    badges = [clean_text(b.get_text(" ", strip=True)) for b in hero.select(".badge")]
    return {
        "kicker": clean_text(kicker.get_text(" ", strip=True)) if kicker else None,
        "h1": clean_text(h1.get_text(" ", strip=True)) if h1 else None,
        "val": clean_text(val.get_text(" ", strip=True)) if val else None,
        "badges": [b for b in badges if b],
    }


def rupiah_to_int(s: str | None) -> int | None:
    if not s:
        return None
    digits = re.sub(r"[^\d]", "", s)
    return int(digits) if digits else None


def parse_file(path: str, folder: str) -> dict | None:
    raw = open(path, encoding="utf-8").read()

    m_asm = re.search(r"<!--\s*ASSUMPTIONS:\s*(.*?)-->", raw, re.S)
    assumptions = clean_text(m_asm.group(1)) if m_asm else None

    soup = BeautifulSoup(raw, "html.parser")

    # JSON-LD WAJIB dibaca sebelum tag script dibuang dari soup
    ld = parse_jsonld(soup)
    svc = ld.get("Service", {})
    faq_ld = ld.get("FAQPage", {}).get("mainEntity", [])

    for sc in soup(["script", "style", "noscript"]):
        sc.decompose()

    title_tag = soup.find("title")
    title = clean_text(title_tag.get_text()) if title_tag else None

    hero = parse_hero(soup)
    stats = parse_stats(soup)

    # breadcrumb: item ke-2 = nama kategori
    kategori = None
    bl = ld.get("BreadcrumbList", {}).get("itemListElement", [])
    if len(bl) >= 2:
        kategori = bl[1].get("name")

    area = [x.get("name") for x in svc.get("areaServed", []) if x.get("name")]
    provinsi = area[1] if len(area) > 1 else None
    if not provinsi and assumptions:
        m = re.search(r"lokal=([^;]+)", assumptions)
        if m:
            provinsi = clean_text(m.group(1))

    sections = []
    faq = []
    related: list[dict] = []
    region_note = None
    price_info: dict = {}

    for sec in soup.find_all("section"):
        parsed = parse_section(sec)
        if not parsed:
            continue
        sid = parsed["id"]
        if sid == "harga":
            price_info = parse_price_card(sec)
        elif sid == "faq":
            faq = parse_faq(sec)
        elif sid == "terkait":
            related, region_note = parse_related(sec)
        sections.append(parsed)

    # FAQ fallback JSON-LD bila details kosong
    if not faq and faq_ld:
        faq = [{"q": f.get("name", ""), "a": f.get("acceptedAnswer", {}).get("text", "")}
               for f in faq_ld]

    body_text = clean_text(soup.get_text(" ", strip=True))
    words = len(body_text.split())

    return {
        "kode": assumptions.split("kode=")[1].split(";")[0].strip() if assumptions and "kode=" in assumptions else None,
        "slug": os.path.basename(path)[:-5],
        "folder": folder,
        "kategori": kategori,
        "title": title,
        "name": svc.get("name") or hero["h1"],
        "h1": hero["h1"],
        "kicker": hero["kicker"],
        "val": hero["val"],
        "badges": hero["badges"],
        "stats": stats,
        "metaDesc": clean_text(svc.get("description", "")) or None,
        "serviceType": svc.get("serviceType"),
        "areaServed": area,
        "provinsi": provinsi,
        "price": rupiah_to_int(price_info.get("price")) or (svc.get("offer", {}).get("price") or None),
        "priceOld": rupiah_to_int(price_info.get("priceOld")),
        "hematPct": rupiah_to_int(re.search(r"\d+", price_info.get("ribbon") or "").group(0)) if price_info.get("ribbon") and re.search(r"\d+", price_info["ribbon"]) else None,
        "priceBasis": price_info.get("priceBasis"),
        "termasuk": price_info.get("termasuk", []),
        "terpisah": price_info.get("terpisah", []),
        "disclaimers": price_info.get("disclaimers", []),
        "sections": sections,
        "faq": faq,
        "related": related,
        "regionNote": region_note,
        "assumptions": assumptions,
        "words": words,
    }


def main() -> int:
    if not os.path.isdir(SRC_DIR):
        print("FATAL: folder halaman-layanan tidak ada", file=sys.stderr)
        return 1

    manifest_slugs = set()
    if os.path.exists(MANIFEST):
        import csv
        with open(MANIFEST, encoding="utf-8") as f:
            for row in csv.DictReader(f):
                s = (row.get("slug") or "").strip().rstrip("/")
                if s:
                    manifest_slugs.add(s.split("/")[-1])

    index_entries = []
    fails: list[str] = []
    n_files = 0
    warn: list[str] = []

    os.makedirs(OUT_DIR, exist_ok=True)
    for folder in sorted(os.listdir(SRC_DIR)):
        fdir = os.path.join(SRC_DIR, folder)
        if not os.path.isdir(fdir):
            continue
        for fn in sorted(os.listdir(fdir)):
            if not fn.endswith(".html"):
                continue
            n_files += 1
            path = os.path.join(fdir, fn)
            try:
                page = parse_file(path, folder)
            except Exception as e:  # noqa: BLE001
                fails.append(f"{folder}/{fn}: {e!r}")
                continue
            if not page or not page["h1"] or not page["price"]:
                fails.append(f"{folder}/{fn}: data inti kosong (h1/price)")
                continue
            rel_dir = os.path.join(OUT_DIR, folder)
            os.makedirs(rel_dir, exist_ok=True)
            slug = page["slug"]
            with open(os.path.join(rel_dir, slug + ".json"), "w", encoding="utf-8") as f:
                json.dump(page, f, ensure_ascii=False, separators=(",", ":"))
            if slug not in manifest_slugs:
                warn.append(slug)
            index_entries.append({
                "slug": slug,
                "file": f"{folder}/{slug}.json",
                "kode": page["kode"],
                "name": page["name"],
                "kategori": page["kategori"],
                "folder": folder,
                "price": page["price"],
                "provinsi": page["provinsi"],
                "title": page["title"],
                "desc": (page["metaDesc"] or "")[:180],
                "words": page["words"],
            })

    index_entries.sort(key=lambda e: (e["folder"], e["kode"] or e["slug"]))
    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        json.dump(index_entries, f, ensure_ascii=False, separators=(",", ":"))

    # --- ringkasan validasi ---
    n_faq_ok = sum(1 for e in index_entries if e["words"])
    prices = [e["price"] for e in index_entries if e["price"]]
    words = [e["words"] for e in index_entries]
    provs = {e["provinsi"] for e in index_entries if e["provinsi"]}
    print(f"HTML dibaca      : {n_files}")
    print(f"JSON ditulis     : {len(index_entries)}")
    print(f"GAGAL            : {len(fails)}")
    for fl in fails[:10]:
        print("   -", fl)
    print(f"Harga 0/None     : {n_files - len(prices)}")
    print(f"Kata: min/avg/max: {min(words) if words else 0}/{sum(words)//len(words) if words else 0}/{max(words) if words else 0}")
    print(f"Provinsi unik    : {len(provs)}")
    print(f"Slug tdk di manifest: {len(warn)}")
    for w in warn[:5]:
        print("   -", w)
    sz = os.path.getsize(INDEX_PATH)
    print(f"index.json       : {sz/1024:.0f} KB")
    total = sum(
        os.path.getsize(os.path.join(dp, f))
        for dp, _, fs in os.walk(OUT_DIR) for f in fs
    )
    print(f"Total konten     : {total/1024/1024:.1f} MB")
    return 0 if not fails else 2


if __name__ == "__main__":
    sys.exit(main())
