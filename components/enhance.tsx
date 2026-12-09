"use client";

import { useEffect } from "react";

/* The page's motion runs once React has hydrated the page, so its scripts never fight React over the DOM.
   Scripts load in order: smooth scrolling, then the product scenes if the page has them, then the page's motion. */
const load = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.body.appendChild(s);
  });

export function Enhance({ scenes = false }: { scenes?: boolean }) {
  useEffect(() => {
    const w = window as typeof window & { __afEnhanced?: boolean };
    if (w.__afEnhanced) return;
    w.__afEnhanced = true;
    (async () => {
      await load("/assets/vendor/lenis.min.js");
      if (scenes) {
        await load("/assets/floor.js");
        await load("/assets/scenes.js");
      }
      await load("/assets/site.js");
    })().catch((error) => {
      // Without its motion the page stays readable: show anything that was waiting to be revealed.
      document.documentElement.classList.remove("js");
      console.error(error);
    });
  }, [scenes]);
  return null;
}
