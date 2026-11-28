"use client";
import { useEffect, useRef } from "react";
import { cssRGB, onTheme } from "@/lib/fx";
import { createQuad, loop } from "./gl";
import { useMotion } from "./useMotion";

// A drifting cloud of halftone dots that blooms under the cursor, plus a few wind streaks.
const FRAG = `
precision highp float;
uniform vec2 uRes, uMouse;
uniform float uTime, uPush, uCell, uNarrow, uWake;
uniform vec3 uInk;

float rand(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(rand(i), rand(i+vec2(1,0)), f.x), mix(rand(i+vec2(0,1)), rand(i+vec2(1,1)), f.x), f.y);
}
float cloud(vec2 p){
  float v = 0., k = .55;
  for(int i=0;i<4;i++){ v += k*vnoise(p); p = p*2.1 + 11.7; k *= .5; }
  return v;
}
void main(){
  vec2 px = gl_FragCoord.xy;
  mat2 R = mat2(.906, .423, -.423, .906);           // screen angle of the dot grid
  vec2 grid = R * px / uCell;
  vec2 centre = floor(grid) + .5;
  vec2 cpx = centre * uCell * R;                      // inverse rotation (row-vector multiply)
  vec2 uv = cpx / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y) * 1.7;
  float swirl = cloud(p * 1.4 + vec2(uTime*.03, 0.));
  float d = smoothstep(.45, .86, cloud(p + swirl*1.2 + vec2(uTime*.035, uTime*.008)));
  float wide = smoothstep(.34, .94, uv.x) * smoothstep(.25, .8, uv.y) * (1. - smoothstep(.9, 1., uv.y));
  float narrow = smoothstep(.55, .8, uv.y) * (1. - smoothstep(.9, 1., uv.y));
  d *= mix(wide, narrow, uNarrow) * uWake;   // plain paper until the pointer is on the page
  float m = length((cpx - uMouse) / uRes.y);
  d = clamp(d + uPush * exp(-m*m*52.), 0., 1.);
  float radius = sqrt(d) * .64, aa = 1.2 / uCell;
  float a = (1. - smoothstep(radius - aa, radius + aa, length(grid - centre))) * step(.02, d);

  vec2 s = px / uRes;
  float lane = s.y * uRes.y / 5.;
  float row = floor(lane);
  float gate = step(.965, rand(vec2(row, 3.)));
  float way = rand(vec2(row, 17.)) > .5 ? 1. : -1.;   // some run left, some right
  float run = smoothstep(.6, .72, vnoise(vec2(s.x*4.5 + way*uTime*(.6 + rand(vec2(row, 9.))), row*2.7)));
  float thin = 1. - smoothstep(.04, .17, abs(fract(lane) - .5));   // a hairline inside its 5px lane
  float streak = gate * run * thin * smoothstep(.34, .6, s.y) * smoothstep(.12, .5, s.x) * (1. - smoothstep(.76, .84, s.y));
  a = max(a * .88, streak * .55);
  gl_FragColor = vec4(uInk * a, a);
}`;

export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useMotion();
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !on) return;
    const q = createQuad(cv, FRAG);
    if (!q) return;
    const { gl, u } = q;
    let dpr = 1;
    const resize = () => {
      const narrow = innerWidth < 768;
      dpr = Math.min(devicePixelRatio || 1, narrow ? 1.4 : 1.6);
      cv.width = Math.max(1, cv.clientWidth * dpr);
      cv.height = Math.max(1, cv.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u("uRes"), cv.width, cv.height);
      gl.uniform1f(u("uCell"), (narrow ? 7 : 9) * dpr);
      gl.uniform1f(u("uNarrow"), narrow ? 1 : 0);
    };
    const ink = () => gl.uniform3fv(u("uInk"), cssRGB("--ink"));
    resize(); ink();
    const m = { x: -9999, y: -9999, tx: -9999, ty: -9999, push: 0, want: 0, wake: 0, awake: 0 };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      m.tx = (e.clientX - r.left) * dpr;
      m.ty = (r.bottom - e.clientY) * dpr;
      if (m.x < -9000) { m.x = m.tx; m.y = m.ty; }
      m.want = e.clientY < r.bottom ? 0.9 : 0;
      m.awake = 1;
    };
    const away = () => { m.want = 0; m.awake = 0; };
    const stop = loop(cv, 30, (t) => {
      m.x += (m.tx - m.x) * 0.11; m.y += (m.ty - m.y) * 0.11; m.push += (m.want - m.push) * 0.07;
      gl.uniform1f(u("uTime"), t + 30);
      gl.uniform2f(u("uMouse"), m.x, m.y);
      gl.uniform1f(u("uPush"), m.push);
      m.wake += (m.awake - m.wake) * 0.05;
      gl.uniform1f(u("uWake"), m.wake);
      q.draw();
    });
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const offTheme = onTheme(ink);
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", away);
    return () => { stop(); ro.disconnect(); offTheme(); removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", away); };
  }, [on]);
  return <canvas ref={ref} className="hero__canvas" aria-hidden="true" />;
}
