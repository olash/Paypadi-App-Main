// Renders every artboard in brand/launch/pieces/*.html to files in brand/launch/out/.
//
//   node brand/launch/tools/render.mjs                 # all pieces
//   node brand/launch/tools/render.mjs cab-stickers    # one piece (file name without .html)
//
// Each <section class="art" data-name="..."> in a piece becomes:
//   data-kind="print"   -> <name>.pdf at full size with bleed, and a trimmed <name>.png preview
//   data-kind="sticker" -> <name>.pdf, plus a transparent <name>.png
//   data-kind="art"     -> same as sticker: garment and product artwork with no background
//   data-kind="screen"  -> <name>.png at exact pixel size (social, store, email)
//   data-kind="mock"    -> <name>.png preview only (mockups for presentation)
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const piecesDir = path.join(root, "pieces");
const outDir = path.join(root, "out");
const wanted = process.argv.slice(2);
const files = fs.readdirSync(piecesDir).filter((f) => f.endsWith(".html"))
  .filter((f) => !wanted.length || wanted.includes(f.replace(/\.html$/, "")));

const MM = 96 / 25.4;
const browser = await chromium.launch();

async function open(url, dpr, viewport = { width: 2400, height: 2400 }) {
  const ctx = await browser.newContext({ deviceScaleFactor: dpr, viewport });
  const page = await ctx.newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
  return { ctx, page };
}

for (const file of files) {
  const stem = file.replace(/\.html$/, "");
  const url = "file://" + path.join(piecesDir, file);
  const dest = path.join(outDir, stem);
  fs.mkdirSync(dest, { recursive: true });

  const { ctx, page } = await open(url, 1, { width: 2400, height: 1600 });
  const arts = await page.$$eval("section.art", (els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { name: e.dataset.name, kind: e.dataset.kind || "print", bleed: parseFloat(e.dataset.bleed || "0"),
      png: e.dataset.png || "", round: parseFloat(e.dataset.round || "0"), w: r.width, h: r.height };
  }));
  await ctx.close();

  fs.writeFileSync(path.join(dest, "manifest.json"), JSON.stringify(arts.map((a) => ({ name: a.name, kind: a.kind, bleed_mm: a.bleed,
    w_mm: +(a.w / MM).toFixed(2), h_mm: +(a.h / MM).toFixed(2) })), null, 2));
  for (const a of arts) {
    const only = `${url}?only=${encodeURIComponent(a.name)}`;
    const long = Math.max(a.w, a.h);
    const dpr = a.kind === "screen" ? 1 : a.png ? parseFloat(a.png) / long : Math.min(4, Math.max(1, 1800 / long));
    const { ctx: c2, page: p2 } = await open(only, dpr, { width: Math.ceil(a.w), height: Math.ceil(a.h) });
    const b = a.bleed * MM;
    const clip = { x: b, y: b, width: a.w - 2 * b, height: a.h - 2 * b };
    // Round pieces (decals): preview shows the trimmed circle on transparency.
    if (a.round) await p2.evaluate((r) => { const s = document.querySelector("section.art"); s.style.clipPath = `circle(${r}mm at 50% 50%)`; }, a.round);
    await p2.screenshot({ path: path.join(dest, `${a.name}.png`), clip, omitBackground: a.kind === "sticker" || a.kind === "art" || !!a.round });
    if (a.round) await p2.evaluate(() => { document.querySelector("section.art").style.clipPath = ""; });
    if (["print", "sticker", "art"].includes(a.kind) && !a.name.endsWith("-cutmask")) {
      await p2.pdf({ path: path.join(dest, `${a.name}.pdf`), width: `${a.w}px`, height: `${a.h}px`, printBackground: true, pageRanges: "1" });
    }
    await c2.close();
    console.log(`${stem}/${a.name}  ${a.kind}  ${(a.w / MM).toFixed(1)}x${(a.h / MM).toFixed(1)}mm`);
  }
}
await browser.close();
