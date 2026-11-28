"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeroCanvas from "./fx/HeroCanvas";
import Living from "./fx/Living";
import { art } from "@/lib/art";
import { useMotion } from "./fx/useMotion";
import { finePointer, frames } from "@/lib/fx";
import { person } from "@/data/content";

gsap.registerPlugin(ScrollTrigger);

const FIRST = "Nikhil";
const LAST = "Kadam";
const WEIGHT = [-0.7, 0.5, -0.25, 1, -0.9, 0.35, -0.55, 0.8, -0.3, 0.65, -0.8];

function Letters({ word }: { word: string }) {
  return <>{word.split("").map((c, i) => <span key={i} className="hero__ch">{c}</span>)}</>;
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const on = useMotion();

  useEffect(() => {
    const hero = ref.current;
    if (!hero || !on) return;
    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(hero);
      // opening sequence
      const intro = () => {
        gsap.timeline({ defaults: { ease: "power4.out" } })
          .fromTo(q(".hero__title"), { scale: 1.05, transformOrigin: "0% 100%" }, { scale: 1, duration: frames(4), ease: "steps(3)" }, 0)
          .fromTo(q(".hero__slash"), { clipPath: "inset(-40% 100% -40% 0)" }, { clipPath: "inset(-40% 0% -40% 0)", duration: frames(10), ease: "power4.inOut" }, frames(1))
          .fromTo(q(".hero__art"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: frames(15), ease: "power4.inOut", clearProps: "clipPath" }, frames(6))
          .from(q("[data-intro]"), { y: 26, autoAlpha: 0, duration: frames(16), stagger: frames(2.5) }, frames(5));
      };
      if (document.documentElement.hasAttribute("data-loading")) {
        addEventListener("nk:intro", intro, { once: true });
        cleanups.push(() => removeEventListener("nk:intro", intro));
      } else intro();

      // scroll: layers move at different speeds
      const st = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
      gsap.to(q(".hero__slash"), { yPercent: 40, rotate: -3, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__art"), { scale: 1.1, yPercent: 4, transformOrigin: "70% 100%", ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__canvas"), { yPercent: 18, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__title, .hero__top"), { yPercent: -6, ease: "none", scrollTrigger: st });

      const desktop = matchMedia("(min-width: 900px)").matches && finePointer();
      // the first page stays put while chapter two slides over it
      if (desktop && hero.offsetHeight <= innerHeight + 4) {
        ScrollTrigger.create({ trigger: hero, start: "top top", end: "bottom top", pin: true, pinSpacing: false });
        gsap.to(q(".hero__foot"), { autoAlpha: 0, y: -40, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "45% top", scrub: true } });
      }
      // each letter of the name leans towards the mouse by a different amount
      if (desktop) {
        const letters = q(".hero__title .hero__ch") as HTMLElement[];
        gsap.set(letters, { transformPerspective: 700 });
        const v = { x: 0, y: 0 };
        const slot = letters.map((el) => Array.from(el.parentElement!.children).indexOf(el) + (el.closest(".hero__word--line") ? FIRST.length : 0));
        const apply = () => letters.forEach((el, i) => {
          const k = WEIGHT[slot[i] % WEIGHT.length];
          gsap.set(el, { x: v.x * k * 9, y: v.y * k * 7, rotationY: v.x * (5 + 3 * k), rotationX: -4 * v.y });
        });
        const tx = gsap.quickTo(v, "x", { duration: 0.4, ease: "power3", onUpdate: apply });
        const ty = gsap.quickTo(v, "y", { duration: 0.4, ease: "power3", onUpdate: apply });
        const move = (e: PointerEvent) => { const r = hero.getBoundingClientRect(); tx(((e.clientX - r.left) / r.width - 0.5) * 2); ty(((e.clientY - r.top) / r.height - 0.5) * 2); };
        const leave = () => { tx(0); ty(0); };
        hero.addEventListener("pointermove", move, { passive: true });
        hero.addEventListener("pointerleave", leave);
        cleanups.push(() => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); });
      }
    }, hero);
    return () => { cleanups.forEach((f) => f()); ctx.revert(); };
  }, [on]);

  return (
    // The wrapper matters: pinning moves the section into a new element, and React must still be
    // able to remove one node it owns when you navigate away.
    <div className="hero-wrap">
    <section ref={ref} id="opening" className="hero on-paper" aria-labelledby="hero-title">
      <HeroCanvas />
      <div className="hero__art"><Living src={art.hero} fit="contain" position={[100, 100]} focus={[0.42, 0.34]} /></div>

      <div className="hero__top" data-intro>
        <span className="hero__kanji jp" lang="ja">第一章</span>
        <span className="label mute">Chapter 01</span>
        <span className="hero__rule" />
        <span className="label hero__role">{person.role} · {person.city}</span>
      </div>

      <div className="hero__stage">
      {/* one solid ink stroke; the noise filter only roughens its edges */}
      <svg className="hero__slash" viewBox="0 0 1300 440" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="nk-edge" x="-5%" y="-30%" width="110%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.11" numOctaves="3" seed="12" />
            <feDisplacementMap in="SourceGraphic" scale="30" />
          </filter>
        </defs>
        <g filter="url(#nk-edge)">
          <path d="M-10 288 C 130 262, 300 262, 470 226 S 820 188, 960 150 S 1180 112, 1320 108 L 1316 178 C 1170 184, 1060 214, 930 232 S 640 280, 470 306 S 150 344, -6 368 Z" />
          <path d="M90 372 L 250 352 L 232 362 Z M 668 292 L 838 262 L 826 270 Z M 1010 124 L 1150 100 L 1140 108 Z" />
        </g>
      </svg>
      <div className="hero__title">
        <h1 id="hero-title" className="hero__name display" aria-label={person.name}>
          <span className="hero__word hero__word--solid" aria-hidden="true">
            <span className="hero__outline"><Letters word={FIRST} /></span>
            <span className="hero__ink"><Letters word={FIRST} /></span>
          </span>
          <span className="hero__word hero__word--line" aria-hidden="true"><Letters word={LAST} /></span>
        </h1>
      </div>
      </div>

      <div className="hero__foot">
        <div data-intro>
          <p className="hero__tag">I build backends that hold up, <em>and AI that asks first.</em></p>
          <div className="hero__ctas">
            <a className="btn btn--solid" href="#work" data-magnetic>View the work <span className="arrow">→</span></a>
            <a className="btn" href="#contact" data-magnetic>Hire me</a>
          </div>
        </div>
        <dl className="facts" data-intro>
          <div><dt>Now</dt><dd>{person.now}</dd></div>
          <div><dt>Stack</dt><dd>{person.stackLine}</dd></div>
          <div><dt>Status</dt><dd><span className="status-dot" />{person.status}</dd></div>
        </dl>
      </div>
    </section>
    </div>
  );
}
