"use client";
import { useEffect, useRef, useState } from "react";
import { cssRGB, onTheme } from "@/lib/fx";
import { createQuad, loop } from "./gl";
import { useMotion } from "./useMotion";

// "Living ink": a still drawing that ripples like it's in the wind (stepped at 12 fps, like hand-drawn
// animation) and shifts slightly with the mouse. Dark pixels become ink in the theme colour.
const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes, uShift, uFocus;
uniform vec4 uBox;
uniform vec3 uInk;
uniform float uTime, uAmp;
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = (px - uBox.xy) / uBox.zw + uShift;
  float t = floor(uTime * 12.) / 12.;
  float near = .2 + .8 * (1. - smoothstep(0., .5, distance(uv * vec2(1.46, 1.), uFocus * vec2(1.46, 1.))));
  vec2 gust = vec2(
    sin(uv.y * 29. + t * 4.6) + .55 * sin(uv.y * 63. + uv.x * 21. - t * 6.8),
    .8 * cos(uv.x * 24. - t * 3.7) + .3 * sin(uv.x * 57. + t * 5.9)
  ) * uAmp * near;
  vec2 p = uv + gust;
  float inside = step(0., p.x) * step(p.x, 1.) * step(0., p.y) * step(p.y, 1.);
  vec4 tx = texture2D(uTex, p);
  float dark = (1. - tx.r) * tx.a;
  float a = smoothstep(.05, .92, dark) * inside;
  gl_FragColor = vec4(uInk * a, a);
}`;

type Props = { src: string; fit?: "cover" | "contain"; position?: [number, number]; focus?: [number, number]; amp?: number; drift?: number; ink?: string };

export default function Living({ src, fit = "cover", position = [50, 50], focus = [0.5, 0.5], amp = 0.0036, drift = 16, ink = "--ink" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const on = useMotion();
  const [px, py] = position;
  const [fx, fy] = focus;

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !on) return;
    let dead = false;
    const cleanups: (() => void)[] = [];
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      const q = createQuad(cv, FRAG);
      if (!q) return;
      const { gl, u } = q;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(u("uFocus"), fx, fy);
      gl.uniform1f(u("uAmp"), amp);
      const resize = () => {
        const dpr = Math.min(devicePixelRatio || 1, 1.6);
        cv.width = Math.max(1, cv.clientWidth * dpr);
        cv.height = Math.max(1, cv.clientHeight * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform2f(u("uRes"), cv.width, cv.height);
        const pick = fit === "contain" ? Math.min : Math.max; // same framing as CSS object-fit
        const k = pick(cv.width / img.width, cv.height / img.height);
        const w = img.width * k, h = img.height * k;
        gl.uniform4f(u("uBox"), (px / 100) * (cv.width - w), (py / 100) * (cv.height - h), w, h);
      };
      const colour = () => gl.uniform3fv(u("uInk"), cssRGB(ink));
      resize(); colour();
      const m = { x: 0, y: 0, tx: 0, ty: 0 };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        m.tx = (e.clientX / innerWidth - 0.5) * 2;
        m.ty = (e.clientY / innerHeight - 0.5) * 2;
      };
      addEventListener("pointermove", move, { passive: true });
      const ro = new ResizeObserver(resize);
      ro.observe(cv);
      cleanups.push(
        loop(cv, 30, (t) => {
          m.x += (m.tx - m.x) * 0.06; m.y += (m.ty - m.y) * 0.06;
          const w = cv.clientWidth || 1;
          gl.uniform2f(u("uShift"), (m.x * drift) / w, (m.y * drift * 0.6) / w);
          gl.uniform1f(u("uTime"), t);
          q.draw();
          setReady(true);
        }),
        onTheme(colour),
        () => ro.disconnect(),
        () => removeEventListener("pointermove", move),
      );
    };
    img.src = src;
    return () => { dead = true; cleanups.forEach((f) => f()); setReady(false); };
  }, [on, src, fit, px, py, fx, fy, amp, drift, ink]);

  return (
    <div className="living" data-ready={ready && on} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="living__img" src={src} alt="" style={{ objectFit: fit, objectPosition: `${px}% ${py}%` }} />
      <canvas ref={ref} className="living__canvas" />
    </div>
  );
}
