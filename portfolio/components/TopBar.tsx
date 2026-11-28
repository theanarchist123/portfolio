"use client";
import { useEffect, useState } from "react";
import { chapters, themes } from "@/lib/chapters";
import { getLenis } from "@/lib/fx";
import { person } from "@/data/content";

const quick = [["02", "Work", "work"], ["03", "Stack", "stack"], ["04", "About", "story"], ["08", "Contact", "contact"]];
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

export default function TopBar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("blood");
  const [motion, setMotion] = useState("on");
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme ?? "blood");
    setMotion(document.documentElement.dataset.motion ?? "on");
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    getLenis()?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", key);
      getLenis()?.start();
      document.body.style.overflow = "";
    };
  }, [open]);

  const pick = (id: string) => { document.documentElement.dataset.theme = id; setTheme(id); save("nk-theme", id); };
  const flip = () => {
    const v = motion === "on" ? "off" : "on";
    document.documentElement.dataset.motion = v;
    setMotion(v);
    save("nk-motion", v);
  };

  const dots = (
    <div className="theme-dots" role="group" aria-label="Colour theme">
      {themes.map((t) => (
        <button key={t.id} type="button" className="theme-dot" style={{ background: t.dot }} aria-pressed={theme === t.id} aria-label={`${t.id} theme`} title={t.id} onClick={() => pick(t.id)} />
      ))}
    </div>
  );
  const toggle = (
    <button type="button" className="motion-toggle" aria-pressed={motion === "on"} onClick={flip}>
      <span className="motion-toggle__dot" />Motion {motion}
    </button>
  );

  return (
    <>
      <header className={stuck ? "topbar is-stuck" : "topbar"}>
        <a href="/#opening" className="brand" aria-label={`${person.name}: back to the top`}>
          <span className="brand__mark">{person.initials}</span>
          <span className="brand__handle">theanarchist123</span>
        </a>
        <nav className="topbar__nav" aria-label="Primary">
          {quick.map(([n, label, id]) => <a key={id} href={`/#${id}`} className="navlink"><span>{n}</span>{label}</a>)}
        </nav>
        <div className="topbar__tools">
          {dots}
          {toggle}
          <button type="button" className="menu-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
            <span className="menu-btn__bars" />Menu
          </button>
        </div>
      </header>

      <div className="menu" data-open={open} role="dialog" aria-modal="true" aria-label="Contents" inert={!open} data-lenis-prevent>
        <div className="menu__head">
          <span className="label">Volume 01 — Contents</span>
          <button type="button" className="menu__close label" onClick={() => setOpen(false)}>Close</button>
        </div>
        <ol className="menu__list">
          {chapters.map((c, i) => (
            <li key={c.id} style={{ transitionDelay: open ? `${0.2 + i * 0.045}s` : "0s" }}>
              <a href={`/#${c.id}`} onClick={() => setOpen(false)}>
                <span className="menu__no">{c.n}</span>
                <span className="display">{c.label}</span>
                <span className="jp" lang="ja">{c.kanji}</span>
              </a>
            </li>
          ))}
        </ol>
        <div className="menu__foot">{dots}{toggle}</div>
      </div>
    </>
  );
}
