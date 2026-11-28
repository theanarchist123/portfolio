import { projects, shelf } from "@/data/content";
import { css } from "./Bits";

type Tome = { no: string; title: string; line: string; foot: string; href: string; ext: boolean; row?: number };

const books: Tome[] = [
  ...projects.map((p, i) => ({ no: String(i + 1).padStart(2, "0"), title: p.name.replace(" (OpsHub)", ""), line: p.tag, foot: p.recognition, href: `/work/${p.slug}`, ext: false })),
  ...shelf.map((s, i) => ({ no: s.no, title: s.spine, line: s.note, foot: s.foot, href: s.href, ext: true, row: i + 1 })),
];

// [thickness, height factor, title scale, colour face]
const shapes = [
  [2.5, 1, 1, 1], [1.9, 0.9, 0.9, 2], [2.8, 0.96, 1, 3], [2.1, 0.85, 0.95, 4],
  [2.5, 1, 1, 1], [1.8, 0.88, 0.9, 2], [2.4, 0.94, 0.95, 3], [2.0, 0.92, 0.95, 2],
];

/** A row of 3D books. Hover one (or its list row below) and it slides out to show the cover. */
export default function Shelf() {
  return (
    <div className="shelf">
      <div className="shelf__row" data-turn="7">
        {books.map((b, i) => {
          const [t, k, s, face] = shapes[i % shapes.length];
          return (
            <span className="tome__place" data-reveal="drop" key={b.title}>
              <a
                className={`tome tome--${face}${b.row ? ` tome--a${b.row}` : ""}`}
                style={css({ "--t": t, "--k": k, "--s": s })}
                href={b.href}
                {...(b.ext ? { target: "_blank", rel: "noreferrer" } : {})}
                data-cursor="Open"
                aria-label={`${b.title}: ${b.line}`}
              >
                <span className="tome__box">
                  <span className="tome__face tome__spine">
                    <span className="tome__title">{b.title}</span>
                    <span className="tome__no">{b.no}</span>
                  </span>
                  <span className="tome__face tome__cover">
                    <span className="tome__small">{b.no}</span>
                    <span className="tome__covertitle">{b.title}</span>
                    <span className="tome__small">{b.line}</span>
                    <span className="tome__foot tome__small">{b.foot}</span>
                  </span>
                  <span className="tome__face tome__side" />
                  <span className="tome__face tome__top" />
                </span>
              </a>
            </span>
          );
        })}
      </div>
    </div>
  );
}
