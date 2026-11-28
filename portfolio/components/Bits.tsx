import type { CSSProperties } from "react";

export const css = (v: Record<string, string | number>) => v as CSSProperties;

/** Two crossing, slanted ticker tapes between chapters. */
export function Tapes({ a, b, tone = "ink-paper" }: { a: string[]; b: string[]; tone?: "ink-paper" | "paper-ink" }) {
  const run = (items: string[], key: string) => (
    <span className="tape__run" key={key}>
      {[...items, ...items].map((w, i) => (
        <span className="tape__item" key={i}>{w}<span className="tape__star">✦</span></span>
      ))}
    </span>
  );
  const tape = (cls: string, items: string[]) => (
    <div className={`tape ${cls} display`}>
      <div className="tape__shift"><div className="tape__track">{run(items, "x")}{run(items, "y")}</div></div>
    </div>
  );
  return <div className={`tapes tapes--${tone}`} aria-hidden="true">{tape("tape--a", a)}{tape("tape--b", b)}</div>;
}

export function ChapterHead({ n, kanji, label, plain, accent, lede, id }: { n: string; kanji: string; label: string; plain: string; accent: string; lede?: string; id: string }) {
  return (
    <header className="ch-head">
      <span className="ch-ghost display" data-parallax="22" aria-hidden="true">{n}</span>
      <p className="ch-meta label" data-reveal="up"><span className="jp" lang="ja">{kanji}</span> {"//"} Chapter {n} — {label}</p>
      <h2 id={id} className="ch-title display" data-reveal="chars">{plain} <span>{accent}</span></h2>
      {lede ? <p className="ch-lede" data-reveal="lines">{lede}</p> : null}
    </header>
  );
}
