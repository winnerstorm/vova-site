"use client";

import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";

/**
 * Светящееся кольцо за первым экраном — пока нет шоурила (site.showreel.src).
 * Рисуется шейдером в родном разрешении экрана, движение считается от времени:
 * ролика нет, поэтому нет ни сжатия, ни стыка петли. Шум (дизеринг) убирает полосы на тёмном градиенте.
 */
const vertex = /* glsl */ `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  float unit = min(uResolution.x, uResolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / unit;
  vec2 range = max(0.5 * uResolution / unit - 0.46, vec2(0.0)) + vec2(0.04, 0.05);
  vec2 center = range * vec2(
    0.75 * sin(uTime * 0.19) + 0.25 * sin(uTime * 0.31 + 1.3),
    0.75 * sin(uTime * 0.23 + 0.8) + 0.25 * cos(uTime * 0.37)
  );
  float r = length(p - center);
  float radius = 0.285 + 0.008 * sin(uTime * 0.6);

  float d = r - radius;
  float ring = exp(-d * d / 0.0062);
  float halo = smoothstep(0.62, 0.26, r) * smoothstep(0.1, 0.34, r);
  float core = smoothstep(radius, 0.06, r);

  vec3 color = vec3(0.047, 0.047, 0.043);
  color += vec3(0.012, 0.050, 0.105) * halo;
  color += vec3(0.085, 0.012, 0.0) * core * smoothstep(0.0, 0.16, r);
  color = mix(color, vec3(1.0, 0.29, 0.11), ring);

  color += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 128.0;
  gl_FragColor = vec4(color, 1.0);
}
`;

export function HeroOrb() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ alpha: false, antialias: false, depth: false });
    } catch {
      return; // нет WebGL — остаётся CSS-градиент
    }
    const gl = renderer.gl;
    if (!gl) return;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.setAttribute("aria-hidden", "true");

    const resolution = new Float32Array([1, 1]);
    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex,
      fragment,
      depthTest: false,
      depthWrite: false,
      uniforms: { uResolution: { value: resolution }, uTime: { value: 0 } },
    });
    const mesh = new Mesh(gl, { geometry, program });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let raf = 0;
    let visible = false;
    let last = 0;
    let time = 0;

    const render = () => {
      program.uniforms.uTime.value = time;
      renderer.render({ scene: mesh });
    };
    const loop = (now: number) => {
      // после паузы движение продолжается с того же места, без прыжка
      time += last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      render();
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      const run = visible && !document.hidden && !still.matches;
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 3);
      renderer.setSize(w, h);
      canvas.style.width = "";
      canvas.style.height = "";
      resolution[0] = gl.drawingBufferWidth;
      resolution[1] = gl.drawingBufferHeight;
      render();
    };

    container.appendChild(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(container);
    document.addEventListener("visibilitychange", sync);
    still.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      still.removeEventListener("change", sync);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <div ref={ref} className="hero__orb" />;
}
