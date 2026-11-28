"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { frames, getLenis } from "@/lib/fx";

/** First visit: counts 000 to 100 while the name fills with ink, then drops away and fires "nk:intro". */
export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!el || !root.hasAttribute("data-loading")) return;
    const num = el.querySelector<HTMLElement>(".loader__num")!;
    const state = { p: 0 };
    let done = false;
    const paint = () => {
      const ink = document.querySelector<HTMLElement>(".hero__ink");
      if (ink) {
        // liquid edge: a polygon whose lower side is a moving wave at p% of the height
        const t = performance.now() / 230;
        const amp = state.p > 1 && state.p < 99 ? 5 : 0;
        const base = state.p * 1.1 - (state.p < 1 ? 14 : 0);
        const pts = ["-5% -10%", "105% -10%"];
        for (let i = 12; i >= 0; i--) pts.push(`${((i / 12) * 100).toFixed(1)}% ${(base + Math.sin(i * 0.9 + t) * amp).toFixed(2)}%`);
        ink.style.clipPath = `polygon(${pts.join(",")})`;
      }
      num.textContent = String(Math.round(state.p)).padStart(3, "0");
    };
    const finish = () => {
      if (done) return;
      done = true;
      gsap.ticker.remove(paint);
      const ink = document.querySelector<HTMLElement>(".hero__ink");
      if (ink) ink.style.clipPath = "none";
      try { sessionStorage.setItem("nk-seen", "1"); } catch { /* private mode */ }
      dispatchEvent(new Event("nk:intro"));
      gsap.to(el, {
        yPercent: 100, duration: frames(8), ease: "power4.inOut",
        onComplete: () => { root.removeAttribute("data-loading"); getLenis()?.start(); },
      });
    };
    gsap.ticker.add(paint);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const tween = gsap.to(state, {
      p: 100, duration: 1.4, ease: "power2.inOut",
      onComplete: () => {
        paint();
        Promise.race([fonts, new Promise((r) => setTimeout(r, 1200))]).then(() => setTimeout(finish, 130));
      },
    });
    const safety = setTimeout(finish, 6000);
    return () => { tween.kill(); gsap.ticker.remove(paint); clearTimeout(safety); };
  }, []);
  return (
    <div ref={ref} className="loader" aria-hidden="true">
      <p className="loader__note label">Inking page 01</p>
      <p className="loader__count display"><span className="loader__num">000</span></p>
    </div>
  );
}
