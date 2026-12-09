# afterflow.dev

The Afterflow website: a static Next.js site published to GitHub Pages at [afterflow.dev](https://afterflow.dev).

## Run it

```sh
pnpm install
pnpm vendor    # copies Lenis into public/assets/vendor (run after updating it)
pnpm dev       # http://localhost:3000
pnpm build     # static export to out/
pnpm check:export
pnpm render:share   # redraws the share images in public/ (needs Google Chrome)
```

A push to `main` lints, builds, checks the export and deploys.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/` | The pages: home, research, company, the RehearsalBench article, 404, sitemap and robots. |
| `components/site.tsx` | The bar, footer, titles, buttons and the sections shared between pages. |
| `public/assets/scenes.js` | The product scenes on the home page, drawn and animated in the page. `floor.js` holds the floor's geometry. |
| `public/assets/site.js` | The page's motion: line reveals, the label button, the step cards, the pause buttons and smooth scrolling. |
| `styles/` | `tokens.css` from the Afterflow style guide, the site's styles, and the RehearsalBench article's styles. |
| `scripts/share/` | The page the share images are drawn from; `scripts/render-share.mjs` saves them. |
| `public/demo/` | The password-protected demo at `/demo/`. It is published from elsewhere; do not edit it here. |

The page scripts run after React has hydrated the page (`components/enhance.tsx`), so links between pages are plain
anchors and each page loads its scripts once.

The design follows the [Afterflow style guide](https://github.com/latentfoundry/afterflow-style-guide).
