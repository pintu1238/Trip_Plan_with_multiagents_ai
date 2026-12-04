/**
 * Landmark-focused 4K-class covers: Wikipedia title → Commons → search.
 * Then optimize to 2880×3840 portrait JPEG.
 *
 * Usage: node scripts/fetch-destination-images.mjs [--force]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "public", "destinations");
const seedsFile = join(__dirname, "..", "lib", "destinations-seeds.ts");
const landmarksFile = join(__dirname, "destination-wiki-landmarks.json");
const force = process.argv.includes("--force");
const skipOptimize = process.argv.includes("--no-optimize");

const FALLBACK_W = 3840;
const FALLBACK_H = 2560;
const WIKI_THUMB = 3840;
const UA = "TripMateAI/1.0 (landmark HD covers; local dev)";

const LANDMARK_WIKI = JSON.parse(readFileSync(landmarksFile, "utf8"));

mkdirSync(outDir, { recursive: true });

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function parseSeeds() {
  const text = readFileSync(seedsFile, "utf8");
  const entries = [];
  const re =
    /slug:\s*"([^"]+)"[^}]*name:\s*"([^"]+)"[^}]*region:\s*"([^"]+)"[^}]*highlights:\s*\[([^\]]+)\]/g;
  let m;
  while ((m = re.exec(text))) {
    const highlights = [...m[4].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    entries.push({
      slug: m[1],
      name: m[2],
      region: m[3],
      firstHighlight: highlights[0] ?? m[2],
      highlights,
    });
  }
  return entries;
}

async function wikiApi(params) {
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    signal: AbortSignal.timeout(25000),
    headers: { "User-Agent": UA },
  });
  if (!res.ok) return null;
  return res.json();
}

async function commonsApi(params) {
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    signal: AbortSignal.timeout(25000),
    headers: { "User-Agent": UA },
  });
  if (!res.ok) return null;
  return res.json();
}

function pickWikiImage(page) {
  if (!page || page.missing !== undefined) return null;
  const thumb = page.thumbnail?.source;
  if (thumb) return thumb.replace(/\/(\d+)px-/, `/${WIKI_THUMB}px-`);
  if (page.original?.source && /\.(jpe?g|webp|png)/i.test(page.original.source)) {
    return page.original.source;
  }
  return null;
}

async function resolveFromRestSummary(title) {
  const slug = title.trim().replace(/ /g, "_");
  if (!slug) return null;
  const res = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`,
    {
      signal: AbortSignal.timeout(20000),
      headers: { "User-Agent": UA },
    },
  );
  if (!res.ok) return null;
  const data = await res.json();
  if (data.originalimage?.source) return data.originalimage.source;
  const thumb = data.thumbnail?.source;
  if (thumb) return thumb.replace(/\/(\d+)px-/, `/${WIKI_THUMB}px-`);
  return null;
}

async function resolveFromWikiTitle(title) {
  const params = new URLSearchParams({
    action: "query",
    titles: title,
    prop: "pageimages",
    format: "json",
    piprop: "thumbnail|original",
    pithumbsize: String(WIKI_THUMB),
    origin: "*",
  });
  const data = await wikiApi(params);
  const pages = data?.query?.pages;
  if (!pages) return null;
  return pickWikiImage(Object.values(pages)[0]);
}

async function resolveFromWikiSearch(query) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "1",
    prop: "pageimages",
    format: "json",
    piprop: "thumbnail|original",
    pithumbsize: String(WIKI_THUMB),
    origin: "*",
  });
  const data = await wikiApi(params);
  const pages = data?.query?.pages;
  if (!pages) return null;
  return pickWikiImage(Object.values(pages)[0]);
}

async function resolveFromCommons(landmark) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: landmark,
    gsrnamespace: "6",
    gsrlimit: "3",
    prop: "imageinfo",
    iiprop: "url",
    iiurlwidth: String(WIKI_THUMB),
    format: "json",
    origin: "*",
  });
  const data = await commonsApi(params);
  const pages = data?.query?.pages;
  if (!pages) return null;
  for (const page of Object.values(pages)) {
    const info = page?.imageinfo?.[0];
    const url = info?.thumburl || info?.url;
    if (url && /\.(jpe?g|png|webp)/i.test(url)) return url;
  }
  return null;
}

function titlesForEntry(entry) {
  const country = entry.region.startsWith("India")
    ? "India"
    : entry.region.split("—").pop()?.trim() || entry.region;
  const list = [
    LANDMARK_WIKI[entry.slug],
    entry.firstHighlight,
    ...entry.highlights.slice(1, 3),
    entry.name,
    `${entry.name}, ${country}`,
  ];
  const seen = new Set();
  return list.filter((t) => {
    if (!t || t.length > 90) return false;
    const k = t.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

async function resolveImageUrl(entry) {
  const titles = titlesForEntry(entry);

  for (const title of titles) {
    await sleep(400);
    try {
      const url = await resolveFromRestSummary(title);
      if (url) return { url, src: "wiki-rest" };
    } catch {
      /* next */
    }
    try {
      const url = await resolveFromWikiTitle(title);
      if (url) return { url, src: "wiki-title" };
    } catch {
      /* next */
    }
    try {
      const url = await resolveFromCommons(title);
      if (url) return { url, src: "commons" };
    } catch {
      /* next */
    }
  }

  for (const title of titles.slice(0, 3)) {
    await sleep(220);
    try {
      const url = await resolveFromWikiSearch(`${title} landmark`);
      if (url) return { url, src: "wiki-search" };
    } catch {
      /* next */
    }
  }

  return {
    url: `https://picsum.photos/seed/landmark-${encodeURIComponent(entry.slug)}/${FALLBACK_W}/${FALLBACK_H}`,
    src: "picsum",
  };
}

async function downloadUrl(url, slug, attempt = 0) {
  const res = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(120000),
    headers: { "User-Agent": UA, Accept: "image/*" },
  });
  if (res.status === 429 && attempt < 5) {
    await sleep(4000 * (attempt + 1));
    return downloadUrl(url, slug, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 20000) throw new Error("too small");
  if (buf[0] !== 0xff && buf[0] !== 0x89) throw new Error("not an image");
  writeFileSync(join(outDir, `${slug}.jpg`), buf);
  return Math.round(buf.length / 1024);
}

async function fetchOne(entry) {
  const file = join(outDir, `${entry.slug}.jpg`);
  if (existsSync(file) && !force) return { slug: entry.slug, status: "skip" };

  await sleep(900);
  const { url, src } = await resolveImageUrl(entry);
  try {
    const kb = await downloadUrl(url, entry.slug);
    return { slug: entry.slug, status: src, kb, landmark: titlesForEntry(entry)[0] };
  } catch (e) {
    const fallback = `https://picsum.photos/seed/fb-${entry.slug}/${FALLBACK_W}/${FALLBACK_H}`;
    const kb = await downloadUrl(fallback, entry.slug);
    return { slug: entry.slug, status: "picsum-fb", kb, warn: e.message };
  }
}

function optimizeAllJpegs() {
  const script = join(__dirname, "optimize-destination-jpegs.py");
  const r = spawnSync(process.platform === "win32" ? "python" : "python3", [script], {
    stdio: "inherit",
    cwd: join(__dirname, ".."),
  });
  if (r.status !== 0) console.warn("JPEG optimize step exited", r.status);
}

const slugFilter = new Set(
  process.argv.filter((a) => !a.startsWith("--") && !a.endsWith(".mjs")),
);
const allEntries = parseSeeds();
const entries = slugFilter.size
  ? allEntries.filter((e) => slugFilter.has(e.slug))
  : allEntries;
console.log(`Landmark HD fetch: ${entries.length} destinations (force=${force})\n`);

const counts = {};

for (let i = 0; i < entries.length; i++) {
  const entry = entries[i];
  try {
    const r = await fetchOne(entry);
    counts[r.status] = (counts[r.status] ?? 0) + 1;
    const tag =
      r.status === "skip"
        ? "skip"
        : `${r.status} ${r.kb}KB — ${r.landmark ?? ""}${r.warn ? ` (${r.warn})` : ""}`;
    console.log(`[${i + 1}/${entries.length}] ${r.slug}: ${tag}`);
  } catch (e) {
    counts.fail = (counts.fail ?? 0) + 1;
    console.error(`[${i + 1}/${entries.length}] ${entry.slug}: FAIL ${e.message}`);
  }
}

if (!skipOptimize) {
  console.log("\nCropping to 2880×3840 (4K portrait)…");
  optimizeAllJpegs();
}
console.log("Done.", counts);