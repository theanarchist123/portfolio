"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { finePointer } from "@/lib/fx";
import { useMotion } from "./useMotion";

/** Dot, then a ring over links, then a red disc with a word over anything with data-cursor="…". */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !on || !finePointer()) return;
    const label = el.querySelector<HTMLElement>(".cursor__label")!;
    const x = gsap.quickTo(el, "x", { duration: 0.28, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.28, ease: "power3" });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        el.classList.add("is-on");
      }
      x(e.clientX);
      y(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      const worded = t?.closest<HTMLElement>("[data-cursor]");
      const link = t?.closest("a, button");
      el.classList.toggle("is-label", !!worded);
      el.classList.toggle("is-link", !!link && !worded);
      if (worded) label.textContent = worded.dataset.cursor ?? "";
    };
    const leave = () => { shown = false; el.classList.remove("is-on"); };
    const down = () => el.classList.add("is-down");
    const up = () => el.classList.remove("is-down");
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      el.classList.remove("is-on", "is-label", "is-link", "is-down");
    };
  }, [on]);
  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span className="cursor__dot"><span className="cursor__label" /></span>
    </div>
  );
}
