"use client";
import { useEffect, useRef } from "react";
import { cssRGB, finePointer, onTheme } from "@/lib/fx";
import { useMotion } from "./useMotion";

const LIFE = 420;

/** A short-lived brush line that follows the mouse; faster movement draws it thinner. */
export default function InkTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useMotion();
  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g || !on || !finePointer()) return;
    let pts: { x: number; y: number; t: number }[] = [];
    let raf = 0;
    let dpr = 1;
    let col = cssRGB("--accent");
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = innerWidth * dpr;
      cv.height = innerHeight * dpr;
    };
    size();
    const draw = () => {
      const now = performance.now();
      pts = pts.filter((p) => now - p.t < LIFE);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.lineCap = "round";
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], age = (now - b.t) / LIFE;
        const w = (1 - age) * (10 - 0.12 * Math.min(Math.hypot(b.x - a.x, b.y - a.y), 64));
        if (w <= 0.2) continue;
        g.strokeStyle = `rgba(${col[0] * 255},${col[1] * 255},${col[2] * 255},${0.55 * (1 - age)})`;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
      raf = pts.length > 1 ? requestAnimationFrame(draw) : 0;
      if (!raf) g.clearRect(0, 0, innerWidth, innerHeight);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 60) pts.shift();
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const off = onTheme(() => (col = cssRGB("--accent")));
    addEventListener("pointermove", move, { passive: true });
    addEventListener("resize", size);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("resize", size);
      off();
      cancelAnimationFrame(raf);
      g.clearRect(0, 0, cv.width, cv.height);
    };
  }, [on]);
  return <canvas ref={ref} className="ink-trail" aria-hidden="true" />;
}
