// Copies Lenis, the smooth-scroll library, from node_modules into public/ so the page can load it as a plain script.
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/assets/vendor", { recursive: true });
copyFileSync("node_modules/lenis/dist/lenis.min.js", "public/assets/vendor/lenis.min.js");
copyFileSync("node_modules/lenis/LICENSE", "public/assets/vendor/lenis.LICENSE.txt");
console.log("Copied Lenis into public/assets/vendor");
