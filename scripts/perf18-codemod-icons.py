#!/usr/bin/env python3
# PERF-18 codemod: section server terakhir — sprite ikon + strip Reveal
import re, sys

BASE = "/home/z/my-project/pusatperizinan/src/components/landing/"

def load(f):
    return open(BASE + f, encoding="utf-8").read()

def save(f, s):
    open(BASE + f, "w", encoding="utf-8").write(s)

def sprite_icons(src, icon_names, remove_import_line=True):
    """Ganti <Nama .../> → <I n="Nama" .../> untuk daftar ikon lucide."""
    for name in icon_names:
        pat = re.compile(r"<" + name + r"(?=[\s/>)])")
        src, n = pat.subn(f'<I n="{name}"', src)
        if n:
            print(f"    {name}: {n}x")
    # hapus import lucide (bisa multiline)
    src = re.sub(r'import\s*\{[^}]*\}\s*from\s*"lucide-react";\n', "", src, count=1)
    # pastikan import I ada
    if 'from "@/components/icons/icons"' not in src:
        src = src.replace('import { Badge }', 'import { I } from "@/components/icons/icons";\nimport { Badge }', 1) if "import { Badge }" in src else 'import { I } from "@/components/icons/icons";\n' + src
    return src

print("== testimonials.tsx ==")
s = load("testimonials.tsx")
s = s.replace('import { Reveal } from "@/components/motion/reveal";\n', "")
s = sprite_icons(s, ["Star", "Quote", "BadgeCheck", "ThumbsUp", "CalendarDays", "ArrowRight"])
s = s.replace("""            <Reveal
              key={t.id}
              className="min-w-0"
              y={20}
              delay={(i % 3) * 0.08}
            >""", """            <div key={t.id} className="min-w-0">""")
s = s.replace("</Reveal>", "</div>")
assert "Reveal" not in s, "Reveal sisa di testimonials"
save("testimonials.tsx", s)

print("== team.tsx ==")
s = load("team.tsx")
s = s.replace('import { Reveal } from "@/components/motion/reveal";\n', "")
s = sprite_icons(s, ["BadgeCheck", "Crown", "ShieldCheck"])
s = re.sub(r"<Reveal\s+as=\"article\"\s+y=\{24\}\s+delay=\{\(index % 3\) \* 0\.08\}\s+className=", '<article\n      className=', s)
s = s.replace("</Reveal>\n  );", "</article>\n  );")
assert "<Reveal" not in s
save("team.tsx", s)

print("== comparison.tsx ==")
s = load("comparison.tsx")
s = s.replace('import { Reveal } from "@/components/motion/reveal";\n', "")
s = sprite_icons(s, ["CheckCircle2", "XCircle", "Trophy"])
s = s.replace("""<Reveal
          y={20}
          className="mt-12 overflow-hidden rounded-2xl border border-border/70 shadow-lg bg-card"
        >""", """<div className="mt-12 overflow-hidden rounded-2xl border border-border/70 shadow-lg bg-card">""")
s = s.replace("</Reveal>", "</div>")
assert "<Reveal" not in s
save("comparison.tsx", s)

print("== process.tsx ==")
s = load("process.tsx")
s = s.replace('import { Reveal, STAGGER } from "@/components/motion/reveal";\n', "")
s = s.replace('import { MessagesSquare, FileText, Cog, PartyPopper } from "lucide-react";\n', 'import { I } from "@/components/icons/icons";\n')
s = s.replace('const STEP_ICONS = [MessagesSquare, FileText, Cog, PartyPopper];',
              'const STEP_ICONS = ["MessagesSquare", "FileText", "Cog", "PartyPopper"];')
s = s.replace('<Icon className="h-8 w-8" aria-hidden="true" />', '<I n={Icon} className="h-8 w-8" />')
s = s.replace("""<Reveal
                  key={step.step}
                  delay={i * STAGGER}
                  className="relative text-center"
                >""", """<div
                  key={step.step}
                  className="relative text-center"
                >""")
s = s.replace("</Reveal>", "</div>")
assert "Reveal" not in s
save("process.tsx", s)

print("== pricing.tsx ==")
s = load("pricing.tsx")
s = s.replace('import { Reveal, RevealScale, STAGGER } from "@/components/motion/reveal";\n', "")
s = sprite_icons(s, ["Check", "Sparkles", "ShieldCheck"])
s = s.replace("""<RevealScale
              key={tier.name}
              delay={i * STAGGER}
              className={cn(tier.highlight && "lg:-mt-4 lg:mb-[-1rem]")}
            >""", """<div
              key={tier.name}
              className={cn(tier.highlight && "lg:-mt-4 lg:mb-[-1rem]")}
            >""")
s = s.replace("</RevealScale>", "</div>")
s = s.replace("""<Reveal delay={0.15} className="mt-12 mx-auto max-w-3xl rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 via-transparent to-gold/5 p-5 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">""",
              """<div className="mt-12 mx-auto max-w-3xl rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 via-transparent to-gold/5 p-5 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">""")
s = s.replace("</Reveal>", "</div>")
assert "Reveal" not in s
save("pricing.tsx", s)

print("== office-gallery.tsx ==")
s = load("office-gallery.tsx")
s = s.replace('import { Reveal } from "@/components/motion/reveal";\n', "")
s = sprite_icons(s, ["ArrowRight", "MapPin"])
s = s.replace("""<Reveal
      as="figure"
      y={24}
      delay={(index % 2) * 0.08}
      className={`group relative overflow-hidden rounded-2xl border border-border/70 shadow-sm ${className ?? ""}`}
    >""", """<figure
      className={`group relative overflow-hidden rounded-2xl border border-border/70 shadow-sm ${className ?? ""}`}
    >""")
s = s.replace("</Reveal>\n  );", "</figure>\n  );")
s = s.replace("""<Reveal
          y={24}
          className="mx-auto max-w-2xl text-center"
        >""", """<div className="mx-auto max-w-2xl text-center">""")
s = s.replace("""<Reveal
          y={16}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center"
        >""", """<div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-center">""")
assert "<Reveal" not in s
save("office-gallery.tsx", s)

print("== faq.tsx ==")
s = load("faq.tsx")
s = sprite_icons(s, ["ArrowRight", "ChevronDown"])
save("faq.tsx", s)

print("== stats-bar.tsx ==")
s = load("stats-bar.tsx")
s = sprite_icons(s, ["Users", "FileCheck2", "MapPin", "Building", "ThumbsUp", "Zap"])
save("stats-bar.tsx", s)

print("== government-channels.tsx ==")
s = load("government-channels.tsx")
s = sprite_icons(s, ["ArrowRight", "Landmark", "ShieldCheck"])
save("government-channels.tsx", s)

print("== certifications.tsx ==")
s = load("certifications.tsx")
m = re.search(r'import\s*\{([^}]*)\}\s*from\s*"lucide-react";', s)
names = [x.strip() for x in m.group(1).split(",") if x.strip() and not x.strip().startswith("type ")]
s = sprite_icons(s, names)
save("certifications.tsx", s)

print("== virtual-office.tsx ==")
s = load("virtual-office.tsx")
m = re.search(r'import\s*\{([^}]*)\}\s*from\s*"lucide-react";', s)
names = [x.strip() for x in m.group(1).split(",") if x.strip() and not x.strip().startswith("type ")]
s = sprite_icons(s, names)
save("virtual-office.tsx", s)

print("== catalog-teaser.tsx ==")
s = load("catalog-teaser.tsx")
m = re.search(r'import\s*\{([^}]*)\}\s*from\s*"lucide-react";', s)
if m:
    names = [x.strip() for x in m.group(1).split(",") if x.strip()]
    s = sprite_icons(s, names)
save("catalog-teaser.tsx", s)

print("== hero-copy.tsx ==")
s = load("hero-copy.tsx")
s = s.replace('import {\n  ShieldCheck,\n  Clock,\n  BadgeCheck,\n  Star,\n} from "lucide-react";\n', 'import { I } from "@/components/icons/icons";\n')
s = s.replace("""        {[
          { icon: Clock, text: <T k="heroBullet1" /> },
          { icon: ShieldCheck, text: <T k="heroBullet2" /> },
          { icon: BadgeCheck, text: <T k="heroBullet3" /> },
        ].map((item, i) => (""",
"""        {[
          { icon: "Clock", text: <T k="heroBullet1" /> },
          { icon: "ShieldCheck", text: <T k="heroBullet2" /> },
          { icon: "BadgeCheck", text: <T k="heroBullet3" /> },
        ].map((item, i) => (""")
s = s.replace('<item.icon className="h-3.5 w-3.5" />', '<I n={item.icon} className="h-3.5 w-3.5" />')
s = re.sub(r"<Star(?=[\s/>])", '<I n="Star"', s)
save("hero-copy.tsx", s)

print("SELESAI")
