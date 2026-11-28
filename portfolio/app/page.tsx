/* eslint-disable @next/next/no-img-element */
import Hero from "@/components/Hero";
import Shelf from "@/components/Shelf";
import Footer from "@/components/Footer";
import CopyEmail from "@/components/CopyEmail";
import Living from "@/components/fx/Living";
import { ChapterHead, Tapes, css } from "@/components/Bits";
import { art } from "@/lib/art";
import { experience, layers, offers, person, projects, receipts, shelf, snaps } from "@/data/content";

const TECH = ["Next.js", "TypeScript", "Node.js", "FastAPI", "PostgreSQL", "LangGraph", "Redis", "Docker"];
const PITCH = ["Open to internships", "Backend", "No fluff", "Real tests", "Full stack"];

export default function Home() {
  const mail = `mailto:${person.email}?subject=${encodeURIComponent("Internship opportunity")}`;
  return (
    <>
      <Hero />
      <Tapes a={TECH} b={PITCH} />

      {/* 02 · WORK */}
      <section id="work" className="chapter work on-paper-2" aria-labelledby="work-title">
        <ChapterHead n="02" kanji="第二章" label="Selected work" plain="Selected" accent="Work" id="work-title" lede="Four products, each built around a real problem. Open a panel for the full chapter." />
        <ol className="panels">
          {projects.map((p, i) => (
            <li className="panel" key={p.slug} data-reveal="clip">
              <a className="pcard" href={`/work/${p.slug}`} data-cursor="Open" data-tilt>
                <span className="pcard__media">
                  <span className="pcard__img" data-parallax="5"><img src={p.shots[0].src} alt="" loading="lazy" /></span>
                  <span className="pcard__tone" />
                  <span className="pcard__index display">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="pcard__body">
                  <span className="pcard__meta"><span className="label">{p.role}</span><span className="tag">{p.recognition}</span></span>
                  <span className="pcard__title display">{p.name.replace(" (OpsHub)", "")}</span>
                  <span className="pcard__line">{p.oneLiner}</span>
                  <span className="pcard__foot"><span className="label">{p.stack.slice(0, 4).join(" · ")}</span><span className="pcard__open label">Read <i>→</i></span></span>
                </span>
              </a>
            </li>
          ))}
        </ol>

        <div className="archive">
          <div className="archive__head">
            <div data-reveal="up">
              <p className="label mute">Also on the shelf</p>
              <p className="archive__line">Every project as a volume. <em>Pull one out.</em></p>
            </div>
            <Shelf />
          </div>
          <ol className="rows">
            {shelf.map((s) => (
              <li className="row" key={s.no} data-reveal="up">
                <a className="row__link" href={s.href} target="_blank" rel="noreferrer">
                  <span className="label mute">{s.no}</span>
                  <span className="row__name display">{s.name}</span>
                  <span className="row__line">{s.line}</span>
                  <span className="row__note label mute">{s.note}</span>
                  <span className="row__arrow">↗</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Tapes a={PITCH} b={TECH} tone="paper-ink" />

      {/* 03 · STACK — layers stick and pile up */}
      <section id="stack" className="chapter stack on-ink" aria-labelledby="stack-title">
        <ChapterHead n="03" kanji="第三章" label="The stack" plain="Every" accent="Layer" id="stack-title" lede="Not a wall of logos. Keep scrolling and the layers stack up: what I use at each level of a product, and where I've used it." />
        <ol className="layers">
          {layers.map((l, i) => (
            <li className={`layer${i === layers.length - 1 ? " layer--last" : ""}`} key={l.n} style={css({ "--i": i })}>
              <div className="layer__bar label"><span className="layer__no">{String(i).padStart(2, "0")}</span><span>{l.name}</span><span className="layer__sub">{l.sub}</span></div>
              <div className="layer__body">
                <div><h3 className="layer__name display" data-reveal="chars">{l.name}</h3><p className="layer__tagline">{l.sub}</p></div>
                <div>
                  <ul className="chips">{l.tools.map((t) => <li key={t} data-reveal="drop">{t}</li>)}</ul>
                  <p className="layer__used label"><span>Used in</span>{l.usedIn}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* statement */}
      <section className="statement on-ink" aria-label="The model proposes. Code decides.">
        <div className="statement__cut" data-reveal="slit">
          <img src={art.eyes} alt="" loading="lazy" data-zoom="1.18" />
          <span className="statement__lines" />
        </div>
        <div className="statement__track">
          <p className="statement__text display" data-inkfill data-scrub-x="-58">
            <span>The model proposes</span><i>✦</i><span>No fluff</span><i>✦</i><span className="statement__last">Code decides</span>
          </p>
        </div>
      </section>

      {/* 04 · STORY — comic page */}
      <section id="story" className="chapter story on-paper" aria-labelledby="story-title">
        <ChapterHead n="04" kanji="第四章" label="Story" plain="The" accent="Author" id="story-title" />
        <div className="comic">
          <article className="spanel spanel--place" data-reveal="clip">
            <p className="spanel__no label">1</p>
            <div className="spanel__bg"><img src={art.cliff} alt="" loading="lazy" data-zoom="1.2" /></div>
            <div className="spanel__cap"><h3 className="display">Mumbai</h3><p>I study Information Technology at VESIT, Mumbai. CGPA 8.97, class of 2027.</p></div>
          </article>
          <article className="spanel spanel--quote" data-reveal="clip">
            <p className="spanel__no label">2</p>
            <blockquote><p data-reveal="lines">“If a mistake costs money, a <em>rule should catch it</em>, not a prompt.”</p></blockquote>
            <p className="spanel__side">How I build AI features: the model drafts, plain code decides.</p>
            <span className="spanel__tone" />
          </article>
          <article className="spanel spanel--deadline" data-reveal="clip">
            <p className="spanel__no label">3</p>
            <div className="spanel__bg"><img src={art.dash} alt="" loading="lazy" data-zoom="1.2" /></div>
            <div className="spanel__cap"><h3 className="display">Deadlines</h3><p>Hackathons taught me to scope hard: 1st at Nexathon, 2nd at Hackcelestial, finalist four times.</p></div>
          </article>
          <article className="spanel spanel--now" data-reveal="clip">
            <p className="spanel__no label">4</p>
            <div className="spanel__bg spanel__bg--plain"><img src={art.desk} alt="" loading="lazy" data-zoom="1.2" /></div>
            <div className="spanel__cap"><h3 className="display">Now<span className="spanel__live" /></h3><p>Looking for a 6-month internship in backend, full stack or applied AI.</p></div>
          </article>
          <article className="spanel spanel--motto on-ink" data-reveal="clip">
            <p className="spanel__no label">5</p>
            <div className="spanel__bg spanel__bg--plain"><img src={art.field} alt="" loading="lazy" data-zoom="1.2" /></div>
            <span className="spanel__lines" />
            <p className="spanel__motto display" data-reveal="lines">Proof <em>&gt;</em><br />Claims</p>
          </article>
        </div>
        {snaps.length > 0 && (
          <>
            <p className="label mute snaps__title" data-reveal="up">Off the page</p>
            <ul className="snaps">
              {snaps.map((s, i) => (
                <li key={s.src} data-reveal="deal">
                  <figure className="snap" data-tilt style={css({ "--r": `${[-1.6, 1.2, -0.8, 1.8][i % 4]}deg` })}>
                    <img src={s.src} alt="" loading="lazy" />
                    <figcaption className="label">{s.caption}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* 05 · EXPERIENCE */}
      <section id="experience" className="chapter experience on-paper-2" aria-labelledby="experience-title">
        <ChapterHead n="05" kanji="第五章" label="Experience" plain="On the" accent="Job" id="experience-title" />
        <ol className="xp">
          {experience.map((e) => (
            <li className="xp__item" key={e.n} data-reveal="up">
              <div className="xp__side">
                <p className="label mute">{e.when}{e.now ? <span className="tag">Now</span> : null}</p>
                <p className="xp__no display" aria-hidden="true">{e.n}</p>
              </div>
              <div>
                <h3 className="xp__title display">{e.title}</h3>
                <p className="xp__org label">{e.org}</p>
                {e.shipped.length ? (
                  <ul className="shipped">
                    {e.shipped.map((s, i) => (
                      <li key={s.t} data-reveal="fold"><span className="shipped__tag label">Shipped 0{i + 1}</span><h4 className="display">{s.t}</h4><p>{s.d}</p></li>
                    ))}
                  </ul>
                ) : null}
                {e.line ? <p className="xp__line">{e.line}</p> : null}
                <div className="xp__chips">
                  {e.chips.map((c) => <span className="chip label" key={c}>{c}</span>)}
                  {e.cta ? <a className="xp__cta" href="#contact">{e.cta} →</a> : null}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 06 · RECEIPTS */}
      <section id="receipts" className="chapter receipts on-paper" aria-labelledby="receipts-title">
        <ChapterHead n="06" kanji="第六章" label="Receipts" plain="The" accent="Receipts" id="receipts-title" lede="Hackathon results, each tied to what was built for it." />
        <ol className="slips">
          {receipts.map((r) => (
            <li key={r.no} data-reveal="deal">
              <article className="slip" data-tilt>
                <p className="slip__no label">Receipt No. {r.no}</p>
                <span className="slip__stamp display" data-reveal="stamp">Received</span>
                <h3 className="slip__award display">{r.award}</h3>
                <p className="slip__event">{r.event}</p>
                <p className="slip__meta label">{r.meta}</p>
                {r.built ? <p className="slip__built"><span className="label">Built</span> <a href={r.href} target="_blank" rel="noreferrer">{r.built}</a></p> : null}
              </article>
            </li>
          ))}
        </ol>
      </section>

      <Tapes a={receipts.map((r) => `${r.event} · ${r.award}`)} b={offers.map((o) => o.title)} />

      {/* 07 · SERVICES */}
      <section id="services" className="chapter services on-accent" aria-labelledby="services-title">
        <div className="services__art" data-parallax="7"><Living src={art.aura} position={[70, 40]} focus={[0.4, 0.35]} amp={0.004} /></div>
        <ChapterHead n="07" kanji="第七章" label="For hire" plain="For" accent="Hire" id="services-title" lede="Four things I can do on your team, each backed by something already built." />
        <ol className="offers">
          {offers.map((o) => (
            <li className="offer" key={o.n} data-reveal="up">
              <span className="label">{o.n}</span>
              <h3 className="display">{o.title}</h3>
              <div><p>{o.body}</p><p className="offer__proof label"><span>Proof</span>{o.proof}</p></div>
            </li>
          ))}
        </ol>
        <a className="btn btn--solid" href={mail} data-magnetic>Start a conversation <span className="arrow">→</span></a>
      </section>

      {/* 08 · CONTACT */}
      <section id="contact" className="chapter contact on-ink" aria-labelledby="contact-title">
        <div className="contact__art"><img src={art.city} alt="" loading="lazy" data-zoom="1.18" /></div>
        <ChapterHead n="08" kanji="第八章" label="Contact" plain="Next chapter:" accent="Your team." id="contact-title" />
        <div className="contact__grid">
          <p className="contact__ask" data-reveal="lines">Hiring an intern for six months? Tell me what you&apos;re building and when you need me.</p>
          <div data-reveal="up">
            <p className="label mute">Write to</p>
            <a className="contact__mail display" href={mail} data-cursor="Write">{person.email.split("@")[0]}<wbr />@{person.email.split("@")[1]}</a>
            <div className="hero__ctas">
              <a className="btn btn--solid" href={mail} data-magnetic>Email me <span className="arrow">→</span></a>
              <CopyEmail email={person.email} />
            </div>
          </div>
        </div>
        <ul className="socials">
          {[["GitHub", "theanarchist123", person.github], ["LinkedIn", "Nikhil Kadam", person.linkedin], ["Email", "Say hello", mail]].map(([k, v, href]) => (
            <li key={k} data-reveal="up">
              <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}><span className="label">{k}</span><span className="display">{v}</span><i>↗</i></a>
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </>
  );
}
