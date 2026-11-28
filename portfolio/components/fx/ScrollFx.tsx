"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { finePointer, frames } from "@/lib/fx";
import { useMotion } from "./useMotion";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
CustomEase.create("cut", "0.76,0,0.24,1");
CustomEase.create("slam", "0.16,1,0.3,1");

/**
 * Every scroll and pointer animation on the page, driven by data-attributes:
 *   data-reveal = up | clip | slit | drop | fold | deal | stamp | lines | chars
 *   data-parallax="8"  data-turn="7"  data-scrub-x="-40"  data-inkfill
 *   data-screen  data-zoom="1.15"  data-magnetic  data-tilt
 */
export default function ScrollFx() {
  const on = useMotion();
  const path = usePathname();

  useEffect(() => {
    if (!on) return;
    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const all = <T extends HTMLElement = HTMLElement>(s: string) => gsap.utils.toArray<T>(s);

      const batch = (kind: string, start: string, from: gsap.TweenVars, to: gsap.TweenVars) => {
        const els = all(`[data-reveal="${kind}"]`);
        if (!els.length) return;
        gsap.set(els, from);
        ScrollTrigger.batch(els, { start, once: true, onEnter: (b) => { gsap.to(b, { overwrite: true, ...to }); } });
      };
      batch("up", "top 92%", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: frames(12), ease: "slam", stagger: frames(1.2), clearProps: "opacity,transform" });
      batch("drop", "top 94%", { opacity: 0, y: -90, rotate: (i: number) => (i % 2 ? 7 : -8) }, { opacity: 1, y: 0, rotate: 0, duration: frames(10), ease: "back.out(1.4)", stagger: frames(1), clearProps: "opacity,transform" });
      batch("fold", "top 97%", { opacity: 0, rotationX: -86, transformPerspective: 900, transformOrigin: "50% 0%" }, { opacity: 1, rotationX: 0, duration: frames(11), ease: "back.out(1.5)", stagger: frames(1.4), clearProps: "opacity,transform,transformOrigin" });
      batch("deal", "top 92%", { opacity: 0, rotationY: -80, x: -70, transformPerspective: 1000, transformOrigin: "0% 50%" }, { opacity: 1, rotationY: 0, x: 0, duration: frames(12), ease: "back.out(1.3)", stagger: frames(1.8), clearProps: "opacity,transform,transformOrigin" });
      batch("stamp", "top 90%", { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: frames(5), ease: "steps(4)", stagger: frames(2), delay: frames(6), clearProps: "opacity,scale" });

      // wipes: clip-path hides the element completely, so trigger on the element's position (not visibility)
      all('[data-reveal="clip"], [data-reveal="slit"]').forEach((el) => {
        const slit = el.dataset.reveal === "slit";
        gsap.fromTo(el, { clipPath: slit ? "inset(50% 0% 50% 0%)" : "inset(0% 100% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: frames(slit ? 8 : 12), ease: slit ? "steps(6)" : "cut", clearProps: "clipPath",
          scrollTrigger: { trigger: el, start: slit ? "top 78%" : "top 94%", once: true },
        });
      });

      all('[data-reveal="chars"]').forEach((el) => {
        const split = new SplitText(el, { type: "words,chars" });
        cleanups.push(() => split.revert());
        gsap.from(split.chars, {
          rotationX: 92, yPercent: 30, opacity: 0, transformPerspective: 900, transformOrigin: "50% 100%",
          duration: frames(12), ease: "back.out(1.8)", stagger: frames(0.7), scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      all('[data-reveal="lines"]').forEach((el) => {
        const split = new SplitText(el, { type: "lines", mask: "lines" });
        cleanups.push(() => split.revert());
        gsap.from(split.lines, { yPercent: 112, rotate: 3, duration: frames(15), ease: "slam", stagger: frames(1.6), scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });

      all("[data-parallax]").forEach((el) => {
        const v = parseFloat(el.dataset.parallax || "0");
        gsap.fromTo(el, { yPercent: -v }, { yPercent: v, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
      all("[data-turn]").forEach((el) => {
        const v = parseFloat(el.dataset.turn || "7");
        gsap.fromTo(el, { rotationY: -v }, { rotationY: v, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
      all("[data-scrub-x]").forEach((el) => {
        const v = parseFloat(el.dataset.scrubX || "-40");
        gsap.fromTo(el, { xPercent: 6 }, { xPercent: v, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.5 } });
      });

      // giant statement text fills with ink from left to right as you scroll
      all("[data-inkfill]").forEach((el) => {
        const words = Array.from(el.querySelectorAll<HTMLElement>(":scope > span"));
        el.classList.add("is-fill");
        let progress = 0;
        const paint = () => {
          const edge = (0.02 + 1.2 * progress) * innerWidth;
          for (const w of words) {
            const r = w.getBoundingClientRect();
            w.style.setProperty("--f", gsap.utils.clamp(0, 1, (edge - r.left) / (r.width || 1)).toFixed(3));
          }
        };
        ScrollTrigger.create({ trigger: el, start: "top 94%", end: "top 30%", onUpdate: (s) => { progress = s.progress; }, onRefresh: (s) => { progress = s.progress; paint(); } });
        ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (s) => { if (s.isActive) gsap.ticker.add(paint); else gsap.ticker.remove(paint); } });
        cleanups.push(() => { gsap.ticker.remove(paint); el.classList.remove("is-fill"); });
      });

      all("[data-screen]").forEach((el) => {
        gsap.fromTo(el.firstElementChild, { rotationX: 22, scale: 0.87, transformPerspective: 1400, transformOrigin: "50% 35%" }, { rotationX: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 100%", end: "top 40%", scrub: 0.15 } });
      });
      all("[data-zoom]").forEach((el) => {
        gsap.fromTo(el, { scale: parseFloat(el.dataset.zoom || "1.15") }, { scale: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // crossing tapes slide in opposite directions with the scroll
      all(".tapes").forEach((el) => {
        const st = { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 };
        gsap.fromTo(el.querySelector(".tape--a .tape__shift"), { xPercent: -5 }, { xPercent: 5, ease: "none", scrollTrigger: st });
        gsap.fromTo(el.querySelector(".tape--b .tape__shift"), { xPercent: 5 }, { xPercent: -5, ease: "none", scrollTrigger: st });
      });

      if (!finePointer()) return;
      const listen = (el: HTMLElement, move: (e: PointerEvent) => void, leave: () => void) => {
        el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
        cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
      };
      all("[data-magnetic]").forEach((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
        listen(el, (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.24); y((e.clientY - r.top - r.height / 2) * 0.32); }, () => { x(0); y(0); });
      });
      all("[data-tilt]").forEach((el) => {
        gsap.set(el, { transformPerspective: 1100 });
        const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3" });
        listen(el, (e) => { const r = el.getBoundingClientRect(); rx((0.5 - (e.clientY - r.top) / r.height) * 5); ry(((e.clientX - r.left) / r.width - 0.5) * 6); }, () => { rx(0); ry(0); });
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    const t = setTimeout(refresh, 900);
    return () => { clearTimeout(t); cleanups.forEach((f) => f()); ctx.revert(); };
  }, [on, path]);

  return null;
}
