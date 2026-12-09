import type { DetailedHTMLProps, HTMLAttributes } from "react";

/* <af-scene> is the custom element defined in public/assets/scenes.js. */
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "af-scene": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { name: string; loop?: string; "data-film"?: string };
    }
  }
}
