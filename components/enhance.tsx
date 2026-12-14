"use client";

import { useEffect } from "react";

/* The page's motion runs once React has hydrated the page, so its scripts never fight React over the DOM.
   Scripts load in order: smooth scrolling, then the product scenes if the page has them, then the page's motion. */
/* The scripts in public/ keep one address from build to build, and a browser holds on to them for a while. Each build's
   scripts therefore carry that build's stamp, so a newer page never runs with an older script. While developing, every load
   is stamped anew. */
const BUILD = process.env.NEXT_PUBLIC_BUILD ?? "";
const stamp = (src: string, v: string = BUILD) => (v ? `${src}?v=${v}` : src);

const load = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = stamp(src, process.env.NODE_ENV === "development" ? Date.now().toString(36) : BUILD);
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.body.appendChild(s);
  });

/* pre: a page's own scenes, loaded before the scenes. extra: a page's own motion, loaded last. smooth: false leaves the
   page on the browser's native scrolling. */
export function Enhance({
  scenes = false,
  pre = [],
  extra = [],
  smooth = true,
}: {
  scenes?: boolean;
  pre?: string[];
  extra?: string[];
  smooth?: boolean;
}) {
  const sources = [...(smooth ? ["/assets/vendor/lenis.min.js"] : []), ...(scenes ? ["/assets/floor.js", ...pre, "/assets/scenes.js"] : []), "/assets/site.js", ...extra];
  useEffect(() => {
    const w = window as typeof window & { __afEnhanced?: boolean };
    if (w.__afEnhanced) return;
    w.__afEnhanced = true;
    (async () => {
      for (const src of sources) await load(src);
    })().catch((error) => {
      // Without its motion the page stays readable: show anything that was waiting to be revealed.
      document.documentElement.classList.remove("js");
      console.error(error);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenes]);
  /* The scripts still run in order after hydration, but the browser fetches them with the page instead of one after another
     once React has finished. The hero's title and scene wait on these scripts, so this is what a reader waits for. */
  return (
    <>
      {sources.map((src) => (
        <link key={src} rel="preload" as="script" href={stamp(src)} />
      ))}
    </>
  );
}
