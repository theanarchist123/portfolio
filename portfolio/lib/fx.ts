import type Lenis from "lenis";

/** Shared helpers for the effects layer. */
export const motionOn = () => typeof document !== "undefined" && document.documentElement.dataset.motion !== "off";
export const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
export const frames = (n: number) => n / 24; // timings are expressed in 24 fps frames

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };
export const getLenis = () => lenis;

/** Read a CSS hex colour variable as [r,g,b] in 0..1 */
export function cssRGB(name: string): [number, number, number] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace("#", "");
  const n = parseInt(v.length === 3 ? v.split("").map((c) => c + c).join("") : v || "000000", 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function watch(attribute: string, cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
  return () => mo.disconnect();
}
export const onTheme = (cb: () => void) => watch("data-theme", cb);
export const onMotion = (cb: (on: boolean) => void) => watch("data-motion", () => cb(motionOn()));
