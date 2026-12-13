/**
 * Generator scripts/ver.json dari src/lib/version.ts (mirror 1:1).
 * FIX Task 76: ver.json lampau setengah ter-update (releases.current
 * masih 1.42.0, entri 1.44.0 bolong) — kini digenerate penuh dari
 * single source of truth sehingga tidak bisa lagi berbeda.
 * Jalankan: npx tsx scripts/gen-ver-json.ts (di root repo publik).
 */
import { writeFileSync } from "node:fs";
import {
  APP_NAME, APP_DOMAIN, APP_TAGLINE, APP_VERSION, RELEASE_NAME, RELEASE_DATE,
  RELEASE_CHANNEL, RELEASES, CURRENT_RELEASE, PLATFORM_STATS, NEXT_RELEASE_NOTE,
  versionFullLabel, isSemVer,
} from "../src/lib/version";

const body = {
  success: true,
  product: {
    name: APP_NAME,
    domain: APP_DOMAIN,
    tagline: APP_TAGLINE,
    url: `https://${APP_DOMAIN}`,
  },
  version: {
    current: APP_VERSION,
    label: versionFullLabel(),
    releaseName: RELEASE_NAME,
    releasedAt: RELEASE_DATE,
    channel: RELEASE_CHANNEL,
    timezone: "Asia/Jakarta (WIB)",
    semverValid: isSemVer(APP_VERSION),
    nextRelease: NEXT_RELEASE_NOTE,
  },
  stats: PLATFORM_STATS,
  docs: {
    changelog: "/CHANGELOG.md",
    worklog: "/WORKLOG.md",
    roadmap: "/ROADMAP-99.md",
    dashboard: "https://pusatperizinan.web.id",
    dashboardRepo: "https://github.com/gunaracorp/pusatperizinan.web.id",
    nextRelease: NEXT_RELEASE_NOTE,
  },
  releases: {
    total: RELEASES.length,
    current: CURRENT_RELEASE,
    history: RELEASES,
  },
};

writeFileSync("scripts/ver.json", JSON.stringify(body, null, 2) + "\n");
console.log(`ver.json OK — v${APP_VERSION}, ${RELEASES.length} rilis, models ${PLATFORM_STATS.prismaModels}, sitemap ${PLATFORM_STATS.sitemapSections} seksi`);
