/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import { css } from "@/components/Bits";
import { projects } from "@/data/content";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.name} · Nikhil Kadam`, description: p.oneLiner } : {};
}

const short = (name: string) => name.replace(" (OpsHub)", "");

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const no = String(i + 1).padStart(2, "0");
  const nextNo = String(((i + 1) % projects.length) + 1).padStart(2, "0");

  return (
    <>
      <article className="case" key={p.slug}>
        <header className="case__head on-paper">
          <span className="ch-ghost display" data-parallax="18" aria-hidden="true">{no}</span>
          <a className="case__back label" href="/#work">← All work</a>
          <p className="ch-meta label" data-reveal="up"><span className="jp" lang="ja">第二章</span> {"//"} Chapter 02.{no} — {p.tag}</p>
          <h1 className="case__title display" data-reveal="chars">{short(p.name)}</h1>
          <p className="case__tagline" data-reveal="lines">{p.oneLiner}</p>
          <dl className="case__facts" data-reveal="up">
            <div><dt className="label mute">Role</dt><dd>{p.role}</dd></div>
            <div><dt className="label mute">Status</dt><dd>{p.status}</dd></div>
            <div><dt className="label mute">Proof</dt><dd><span className="tag">{p.recognition}</span></dd></div>
            <div>
              <dt className="label mute">Links</dt>
              <dd className="case__links">
                {p.live ? <a href={p.live} target="_blank" rel="noreferrer">Live site ↗</a> : null}
                {p.code ? <a href={p.code} target="_blank" rel="noreferrer">Source ↗</a> : null}
              </dd>
            </div>
          </dl>
        </header>

        <section className="case__screen on-paper">
          <div data-screen><figure className="frame"><img src={p.shots[0].src} alt={`${p.name}: ${p.shots[0].caption}`} /></figure></div>
        </section>

        <section className="case__story on-paper">
          <p className="case__problem" data-reveal="lines">{p.problem}</p>
          <p className="case__solution" data-reveal="up">{p.summary}</p>
        </section>

        <section className="case__cut on-ink">
          <h2 className="ch-title display" data-reveal="chars">My <span>Cut</span></h2>
          <ol className="cut">
            {p.built.map((b, k) => (
              <li key={b} data-reveal="up"><span className="label">{String(k + 1).padStart(2, "0")}</span><p>{b}</p></li>
            ))}
          </ol>
          {p.honest ? <p className="cut__note" data-reveal="up">Honest note: {p.honest}</p> : null}
        </section>

        <section className="case__flow on-paper-2">
          <h2 className="case__h2 display" data-reveal="chars">{p.flowTitle[0]} <br />{p.flowTitle[1]}</h2>
          <ol className="flow">
            {p.flow.map((f, k) => (
              <li key={f.t} data-reveal="fold">
                <span className="flow__no label">{String(k + 1).padStart(2, "0")}</span>
                <h3 className="display">{f.t}</h3>
                <p>{f.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {p.shots.length > 1 ? (
          <section className="case__gallery on-paper">
            {p.shots.slice(1).map((s, k) => (
              <figure key={s.src} data-reveal="clip" style={css({ "--lift": `${k % 2 ? 3 : 0}rem` })}>
                <div className="frame" data-tilt><img src={s.src} alt={`${p.name}: ${s.caption}`} loading="lazy" /></div>
                <figcaption className="label mute">{s.caption}</figcaption>
              </figure>
            ))}
          </section>
        ) : null}

        <section className="case__result on-accent">
          <span className="tag tag--ink">Result</span>
          <h2 className="case__h2 display" data-reveal="chars">{p.result}</h2>
          <div className="case__built">
            <div>
              <p className="label">Built with</p>
              <ul>{p.stack.map((s) => <li key={s} className="label" data-reveal="drop">{s}</li>)}</ul>
            </div>
            <div className="hero__ctas">
              {p.live ? <a className="btn btn--solid" href={p.live} target="_blank" rel="noreferrer" data-magnetic>Open the live site ↗</a> : null}
              {p.code ? <a className="btn btn--solid" href={p.code} target="_blank" rel="noreferrer" data-magnetic>Read the code ↗</a> : null}
            </div>
          </div>
        </section>

        <a className="case__next on-ink" href={`/work/${next.slug}`} data-cursor="Open">
          <span className="case__nextcopy">
            <span className="label case__kicker">Next chapter — 02.{nextNo}</span>
            <span className="case__nextname display" data-inkfill><span>{short(next.name)}</span></span>
            <span className="case__nexttag">{next.tag} →</span>
          </span>
          <span className="case__nextbook" aria-hidden="true">
            <span className="tome tome--2" style={css({ "--t": 2.4, "--k": 1, "--s": 1 })}>
              <span className="tome__box">
                <span className="tome__face tome__spine"><span className="tome__title">{short(next.name)}</span><span className="tome__no">{nextNo}</span></span>
                <span className="tome__face tome__cover">
                  <span className="tome__small">{nextNo}</span><span className="tome__covertitle">{short(next.name)}</span>
                  <span className="tome__small">{next.tag}</span><span className="tome__foot tome__small">{next.recognition}</span>
                </span>
                <span className="tome__face tome__side" /><span className="tome__face tome__top" />
              </span>
            </span>
          </span>
        </a>
      </article>
      <Footer />
    </>
  );
}
