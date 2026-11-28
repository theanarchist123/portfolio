"use client";
import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { frames, getLenis, motionOn } from "@/lib/fx";

/** Internal links: a flash of speed lines, then a slanted ink sheet wipes between pages. */
export default function PageTransition() {
  const ref = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pendingHash = useRef("");
  const router = useRouter();
  const path = usePathname();

  const goHash = useCallback((hash: string, immediate = false) => {
    const target = document.getElementById(hash);
    if (!target) return;
    const lenis = getLenis();
    lenis?.resize(); // a new page may be much taller than the one we came from
    if (lenis) lenis.scrollTo(target, { immediate, duration: 1.4, force: true });
    else target.scrollIntoView({ behavior: immediate || !motionOn() ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.protocol.startsWith("http")) return;
      e.preventDefault();
      const hash = url.hash.slice(1);
      if (url.pathname === location.pathname) {
        history.replaceState(history.state, "", url.hash || url.pathname);
        // wait a tick so a closing menu can restart scrolling first
        setTimeout(() => (hash ? goHash(hash) : getLenis()?.scrollTo(0)), 30);
        return;
      }
      pendingHash.current = hash;
      const el = ref.current!;
      if (!motionOn()) { router.push(url.pathname); return; }
      if (busy.current) return;
      busy.current = true;
      el.classList.add("is-active");
      getLenis()?.stop();
      const sheet = el.querySelector(".pt__sheet");
      const burst = el.querySelector(".pt__burst");
      gsap.timeline({ onComplete: () => router.push(url.pathname, { scroll: false }) })
        .set(sheet, { clipPath: "polygon(0% 0%, 0% 0%, -30% 100%, -30% 100%)" })
        .set(burst, { autoAlpha: 1 })
        .set(burst, { autoAlpha: 0 }, frames(2.5))
        .to(sheet, { clipPath: "polygon(0% 0%, 130% 0%, 100% 100%, 0% 100%)", duration: frames(9), ease: "power4.inOut" }, frames(1));
    };
    // capture phase, so this runs before any framework link handling
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router, goHash]);

  useEffect(() => {
    const el = ref.current!;
    const hash = pendingHash.current;
    pendingHash.current = "";
    const place = () => {
      getLenis()?.start();
      ScrollTrigger.refresh();
      if (hash) { goHash(hash, true); setTimeout(() => goHash(hash, true), 450); }
      else { getLenis()?.scrollTo(0, { immediate: true, force: true }); scrollTo(0, 0); }
    };
    if (!busy.current) {
      if (hash) setTimeout(place, 80);
      return;
    }
    const t = setTimeout(() => {
      place();
      el.style.pointerEvents = "none"; // let clicks through while the sheet leaves
      gsap.to(el.querySelector(".pt__sheet"), {
        clipPath: "polygon(130% 0%, 130% 0%, 100% 100%, 100% 100%)", duration: frames(13), ease: "power4.inOut",
        onComplete: () => { el.classList.remove("is-active"); el.style.pointerEvents = ""; busy.current = false; },
      });
    }, 280);
    return () => clearTimeout(t);
  }, [path, goHash]);

  return (
    <div ref={ref} className="pt" aria-hidden="true">
      <div className="pt__burst" />
      <div className="pt__sheet" />
    </div>
  );
}
