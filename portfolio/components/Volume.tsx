"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { finePointer } from "@/lib/fx";
import { useMotion } from "./fx/useMotion";
import { person } from "@/data/content";
import { art } from "@/lib/art";

gsap.registerPlugin(ScrollTrigger);

/** The closing hardback: swings round as it scrolls into view, then follows the mouse. */
export default function Volume() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useMotion();
  useEffect(() => {
    const wrap = ref.current;
    if (!wrap || !on) return;
    const book = wrap.querySelector(".volume__book");
    const lean = wrap.querySelector(".volume__lean");
    const ctx = gsap.context(() => {
      gsap.fromTo(book, { rotationY: 120, rotationX: 2 }, { rotationY: 28, rotationX: 8, ease: "none", scrollTrigger: { trigger: wrap, start: "top bottom", end: "center 65%", scrub: 0.6 } });
    }, wrap);
    if (!finePointer()) return () => ctx.revert();
    const ry = gsap.quickTo(lean, "rotationY", { duration: 0.7, ease: "power3" });
    const rx = gsap.quickTo(lean, "rotationX", { duration: 0.7, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      ry(28 * gsap.utils.clamp(-1, 1, (2 * (e.clientX - r.left - r.width / 2)) / innerWidth));
      rx(-13 * gsap.utils.clamp(-1, 1, (2 * (e.clientY - r.top - r.height / 2)) / innerHeight));
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { removeEventListener("pointermove", move); ctx.revert(); };
  }, [on]);

  return (
    <div className="volume" ref={ref} aria-hidden="true">
      <div className="volume__lean">
        <div className="volume__book">
          <div className="volume__face volume__front">
            <p className="volume__top"><span className="volume__mark">{person.initials}</span><span>Vol. 01</span></p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.hero} alt="" loading="lazy" />
            <p className="volume__name"><span>Nikhil</span><span>Kadam</span></p>
            <p className="volume__role">{person.role}</p>
          </div>
          <div className="volume__face volume__back"><span className="jp" lang="ja">完</span><span>End of volume 01</span></div>
          <div className="volume__face volume__spine"><span>{person.name} · Vol. 01</span></div>
          <div className="volume__face volume__fore" />
          <div className="volume__face volume__head" />
          <div className="volume__face volume__tail" />
        </div>
      </div>
    </div>
  );
}
