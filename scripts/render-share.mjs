// Renders the share images (1200 x 630, saved at 2x) from scripts/share/index.html with the site's own fonts,
// styles and product scene. Needs Google Chrome installed. Run after `pnpm build`: `pnpm render:share`.
import { chromium } from "playwright-core";
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const css = readFileSync("styles/tokens.css", "utf8") + "\n" + readFileSync("styles/site.css", "utf8");
const cards = [
  { name: "home", out: "public/opengraph-image.png", scene: 2.9 },
  { name: "rehearsalbench", out: "public/research/rehearsalbench/opengraph-image.png" },
];

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await context.route("**/*", (route) => {
  const url = new URL(route.request().url());
  if (url.pathname === "/_next/static/css/share.css") return route.fulfill({ body: css, contentType: "text/css" });
  const file = url.pathname === "/" ? "scripts/share/index.html" : join("public", decodeURIComponent(url.pathname));
  if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
  return route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "application/octet-stream" });
});
const page = await context.newPage();
for (const card of cards) {
  await page.goto(`http://share.local/?card=${card.name}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  if (card.scene != null) {
    await page.evaluate((t) => { const s = document.querySelector("af-scene"); s.pause(); s.currentTime = t; }, card.scene);
    await page.waitForTimeout(300);
  }
  await page.locator("#share").screenshot({ path: card.out });
  console.log(`Rendered ${card.out}`);
}
await browser.close();
