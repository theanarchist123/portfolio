import Volume from "./Volume";
import { person } from "@/data/content";

export default function Footer() {
  return (
    <footer className="credits on-ink">
      <div className="credits__top">
        <div className="credits__end">
          <span className="credits__kan jp" lang="ja">完</span>
          <p className="display">End of volume 01</p>
        </div>
        <Volume />
      </div>
      <div className="credits__cols">
        <div><p className="label mute">Author</p><p>{person.fullName}<br />{person.role}, {person.city}</p></div>
        <div><p className="label mute">Set in</p><p>Anton, Archivo, Instrument Serif,<br />JetBrains Mono, Shippori Mincho</p></div>
        <div><p className="label mute">Made with</p><p>Next.js, TypeScript, GSAP, Lenis<br />and WebGL. Ink art drawn in code.</p></div>
        <div>
          <p className="label mute">© {new Date().getFullYear()}</p>
          <p>Design inspired by <a href="https://divyanshu-kubde.vercel.app/" target="_blank" rel="noreferrer">Divyanshu Kubde</a>.<br /><a href="/#opening">Read it again ↑</a></p>
        </div>
      </div>
    </footer>
  );
}
