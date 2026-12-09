// Fails the deploy if a page, the demo or a file the pages load is missing from the static export.
import { existsSync, readFileSync } from "node:fs";
const must = [
  "out/index.html", "out/research/index.html", "out/research/rehearsalbench/index.html", "out/company/index.html", "out/404.html",
  "out/research/interventionbench-v0-1/index.html", "out/demo/index.html", "out/demo/opengraph-image.png", "out/opengraph-image.png", "out/sitemap.xml", "out/robots.txt", "out/llms.txt", "out/CNAME",
  "out/assets/site.js", "out/assets/scenes.js", "out/assets/floor.js", "out/assets/vendor/lenis.min.js",
  "out/fonts/newsreader.woff2", "out/fonts/switzer.woff2", "out/design/afterflow/logo/lockup.svg",
];
const missing = must.filter((f) => !existsSync(f));
const home = existsSync("out/index.html") ? readFileSync("out/index.html", "utf8") : "";
for (const text of ["Afterflow simulates your company.", "af-scene", "Sovereign by design."]) if (!home.includes(text)) missing.push(`home page text: ${text}`);
if (missing.length) { console.error("Missing from the export:\n  " + missing.join("\n  ")); process.exit(1); }
console.log(`Export checked: ${must.length} files present.`);
