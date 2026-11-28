"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { chapters } from "@/lib/chapters";

/** Left edge: reading-progress bar plus a vertical "03 / 08 — The stack" label. */
export default function Rail() {
  const bar = useRef<HTMLSpanElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  useEffect(() => {
    let raf = 0;
    let last = "-";
    const run = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleY(${max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0})`;
      let text = "";
      for (const c of chapters) {
        const r = document.getElementById(c.id)?.getBoundingClientRect();
        if (r && r.top <= innerHeight * 0.6 && r.bottom > innerHeight * 0.6) text = `${c.n} / 08 — ${c.label}`;
      }
      const el = tag.current;
      if (text !== last && el) {
        last = text;
        el.classList.remove("is-shown");
        el.textContent = text;
        void el.offsetWidth; // restart the CSS animation
        if (text) el.classList.add("is-shown");
      }
    };
    const queue = () => { raf ||= requestAnimationFrame(run); };
    run();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(raf); };
  }, [path]);
  return (
    <div className="rail" aria-hidden="true">
      <span ref={bar} className="rail__bar" />
      <span ref={tag} className="rail__chapter" />
    </div>
  );
}
