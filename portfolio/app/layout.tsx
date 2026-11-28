import type { Metadata, Viewport } from "next";
import { Anton, Archivo, Instrument_Serif, JetBrains_Mono, Shippori_Mincho } from "next/font/google";
import "./globals.css";
import TopBar from "@/components/TopBar";
import SmoothScroll from "@/components/fx/SmoothScroll";
import ScrollFx from "@/components/fx/ScrollFx";
import Cursor from "@/components/fx/Cursor";
import InkTrail from "@/components/fx/InkTrail";
import Loader from "@/components/fx/Loader";
import PageTransition from "@/components/fx/PageTransition";
import Rail from "@/components/fx/Rail";
import { person } from "@/data/content";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--f-anton", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--f-archivo", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-serif", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });
const jp = Shippori_Mincho({ weight: "800", variable: "--f-jp", display: "swap", preload: false });

export const metadata: Metadata = {
  title: `${person.name} · Backend & Full Stack Developer`,
  description: "Nikhil Kadam builds tested backends and AI features with guardrails: FastAPI, Node, PostgreSQL and LangGraph.",
  authors: [{ name: person.fullName }],
  openGraph: { title: `${person.name} · Volume 01`, description: "Backends that hold up. AI that asks first.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#ece7dc" };

// Before first paint: restore theme and motion, and play the intro once per tab on the home page.
const boot = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('nk-theme');if(t)d.dataset.theme=t;var m=localStorage.getItem('nk-motion');if(m)d.dataset.motion=m;else if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.motion='off';if(d.dataset.motion!=='off'&&location.pathname==='/'&&!location.hash&&!sessionStorage.getItem('nk-seen'))d.setAttribute('data-loading','')}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="blood" data-motion="on" className={`${anton.variable} ${archivo.variable} ${serif.variable} ${mono.variable} ${jp.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <TopBar />
        <Rail />
        <main id="main">{children}</main>
        <SmoothScroll />
        <ScrollFx />
        <PageTransition />
        <InkTrail />
        <Cursor />
        <Loader />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
