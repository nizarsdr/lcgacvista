/**
 * Renders placeholder photography ("plates") with Three.js in headless Chromium.
 *   node scripts/render-plates.mjs            # all plates
 *   node scripts/render-plates.mjs hero-marina # only the named ids
 *
 * Writes public/plates/<id>.webp and updates content/plates.generated.json with
 * dimensions and a tiny blur placeholder for next/image.
 * PLACEHOLDER: replace with commissioned photography; keep ids or update content.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
// Playwright is pre-installed globally in the dev environment (resolved via NODE_PATH); add it as a devDependency elsewhere.
const { chromium } = createRequire(import.meta.url)("playwright");
import sharp from "sharp";
import { plates } from "./plates/specs.mjs";

const root = process.cwd();
const only = process.argv.slice(2);
const todo = only.length ? plates.filter((p) => only.includes(p.id)) : plates;

const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html" };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") {
    res.setHeader("content-type", "text/html");
    return res.end(`<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/scripts/plates/scene.js"></script>`);
  }
  const file = path.join(root, url);
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", types[path.extname(file)] ?? "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("pageerror", e.message));
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 60000 });

const manifestPath = path.join(root, "content/plates.generated.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
fs.mkdirSync(path.join(root, "public/plates"), { recursive: true });

for (const spec of todo) {
  const t0 = Date.now();
  const dataUrl = await page.evaluate((s) => window.renderPlate(s), spec);
  const buf = Buffer.from(dataUrl.split(",")[1], "base64");
  const file = path.join(root, "public/plates", `${spec.id}.webp`);
  // Re-encode for size; keep full resolution, next/image serves smaller widths.
  await sharp(buf).webp({ quality: 82, effort: 6 }).toFile(file);
  const blur = await sharp(buf).resize(16).webp({ quality: 40 }).toBuffer();
  manifest[spec.id] = {
    src: `/plates/${spec.id}.webp`,
    width: spec.width,
    height: spec.height,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    placeholder: true,
  };
  console.log(`${spec.id}  ${((Date.now() - t0) / 1000).toFixed(1)}s  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();
server.close();
