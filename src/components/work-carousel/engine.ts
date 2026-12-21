import { createScrubber, type ScrubberElements } from "./scrubber";
import { POST_FRAG, POST_VERT, RIBBON_FRAG, RIBBON_VERT } from "./shaders";

export type CarouselItem = {
  title: string;
  cover?: string;
  audio?: string;
};

type Elements = {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Пустой квадрат в потоке: задаёт место и размер центральной обложки */
  slot: HTMLElement;
  /** Название в HTML (прозрачное), по нему берём место и шрифт */
  title: HTMLElement;
  info: HTMLElement;
  progress: SVGCircleElement;
  seek: ScrubberElements;
};

type Callbacks = {
  onChange: (index: number) => void;
  onPlaying: (playing: boolean) => void;
};

type Drag = {
  x: number;
  pos: number;
  moved: number;
  lastX: number;
  lastT: number;
  v: number;
};

const INK = "#e5e3dc";
const GRID = 40;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/**
 * Карусель работ: обложки — гибкие листы на ленте с массой и пружиной,
 * поверх — оптика первого экрана. Возвращает управление и destroy().
 * Без WebGL2 работает как обычная листалка (класс .carousel--flat на корне).
 */
export function createCarousel(
  el: Elements,
  items: CarouselItem[],
  cb: Callbacks,
) {
  const { root, canvas, slot, title, info, progress, seek } = el;
  const n = items.length;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
  });
  root.classList.toggle("carousel--flat", !gl);
  const events = new AbortController();
  const on = { signal: events.signal };
  let dead = false;

  // ---------- Сцена ----------
  type Uniforms = Record<string, WebGLUniformLocation | null>;
  let ribbon: WebGLProgram, post: WebGLProgram;
  let grid: WebGLVertexArrayObject, quad: WebGLVertexArrayObject;
  let scene: WebGLTexture | null = null;
  let color: WebGLRenderbuffer | null = null;
  let depth: WebGLRenderbuffer | null = null;
  let resolve: WebGLFramebuffer | null = null;
  let msaa: WebGLFramebuffer | null = null;
  const U: Uniforms = {};
  const P: Uniforms = {};
  const covers: (WebGLTexture | null)[] = items.map(() => null);
  const titles: (WebGLTexture | null)[] = items.map(() => null);
  let ready = false;
  let started = false;
  let width = 0;
  let height = 0;
  let dpr = Math.min(devicePixelRatio || 1, 2);
  const geo = { w: 1, h: 1, s: 1, cx: 0, cy: 0, titleY: 0, titleH: 1 };

  function program(
    g: WebGL2RenderingContext,
    vert: string,
    frag: string,
    u: Uniforms,
    names: string[],
  ) {
    const p = g.createProgram();
    for (const [type, source] of [
      [g.VERTEX_SHADER, vert],
      [g.FRAGMENT_SHADER, frag],
    ] as const) {
      const shader = g.createShader(type)!;
      g.shaderSource(shader, source);
      g.compileShader(shader);
      if (!g.getShaderParameter(shader, g.COMPILE_STATUS) && !g.isContextLost())
        console.error(g.getShaderInfoLog(shader));
      g.attachShader(p, shader);
      g.deleteShader(shader);
    }
    g.bindAttribLocation(p, 0, "p");
    g.linkProgram(p);
    for (const name of names) u[name] = g.getUniformLocation(p, name);
    return p;
  }

  function texture(g: WebGL2RenderingContext, mipmap = false) {
    const t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(
      g.TEXTURE_2D,
      g.TEXTURE_MIN_FILTER,
      mipmap ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR,
    );
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    return t;
  }

  function mesh(g: WebGL2RenderingContext, data: number[]) {
    const vao = g.createVertexArray();
    g.bindVertexArray(vao);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array(data), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    return vao;
  }

  async function init(g: WebGL2RenderingContext) {
    ribbon = program(g, RIBBON_VERT, RIBBON_FRAG, U, [
      "D",
      "B",
      "T",
      "L",
      "H",
      "P",
      "F",
      "S",
      "Cy",
      "M",
      "K",
    ]);
    post = program(g, POST_VERT, POST_FRAG, P, [
      "A",
      "X",
      "R",
      "Pt",
      "Pa",
      "T",
      "I",
      "Rv",
      "V",
      "Vs",
      "Q",
      "Hs",
      "Ck",
      "Tr",
    ]);
    const cells: number[] = [];
    const at = (i: number) => i / GRID - 0.5;
    for (let y = 0; y < GRID; y++)
      for (let x = 0; x < GRID; x++)
        cells.push(
          at(x),
          at(y),
          at(x + 1),
          at(y),
          at(x),
          at(y + 1),
          at(x + 1),
          at(y),
          at(x + 1),
          at(y + 1),
          at(x),
          at(y + 1),
        );
    grid = mesh(g, cells);
    quad = mesh(g, [-1, -1, 3, -1, -1, 3]);

    const family = getComputedStyle(title).fontFamily;
    const images = await Promise.all([
      ...items.map(async ({ cover }) => {
        if (!cover) return null;
        const img = new Image();
        img.src = cover;
        // Обложка не загрузилась — вместо неё останется сгенерированный свет
        return img.decode().then(
          () => img,
          () => null,
        );
      }),
      document.fonts.load(`500 60px ${family}`, "AЯ").then(
        () => null,
        () => null,
      ),
    ]);
    if (dead || g.isContextLost()) return;
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    items.forEach((_, i) => {
      const img = images[i];
      if (!img) return;
      covers[i] = texture(g, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
      g.generateMipmap(g.TEXTURE_2D);
    });
    ready = true;
    size();
  }

  function size() {
    scrubber.size();
    const box = root.getBoundingClientRect();
    if (!box.width) return;
    const s = slot.getBoundingClientRect();
    const t = title.getBoundingClientRect();
    const fontSize = parseFloat(getComputedStyle(title).fontSize);
    const pad = fontSize * 0.5;
    const th = t.height + pad * 2;
    geo.w = box.width;
    geo.h = box.height;
    geo.s = s.width;
    geo.cx = s.left - box.left + s.width / 2;
    geo.cy = s.top - box.top + s.height / 2;
    geo.titleY = 1 - (t.top - box.top + t.height + pad) / box.height;
    geo.titleH = th / box.height;
    if (!gl || !ready) return;

    width = canvas.width = Math.round(geo.w * dpr);
    height = canvas.height = Math.round(geo.h * dpr);
    gl.deleteTexture(scene);
    gl.deleteRenderbuffer(color);
    gl.deleteRenderbuffer(depth);
    gl.deleteFramebuffer(resolve);
    gl.deleteFramebuffer(msaa);
    scene = texture(gl);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    resolve = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, resolve);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      scene,
      0,
    );
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    color = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(
      gl.RENDERBUFFER,
      samples,
      gl.RGBA8,
      width,
      height,
    );
    depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(
      gl.RENDERBUFFER,
      samples,
      gl.DEPTH_COMPONENT16,
      width,
      height,
    );
    msaa = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa);
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.RENDERBUFFER,
      color,
    );
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      depth,
    );
    drawTitles(gl, fontSize, pad, th);
  }

  /** Названия рисуем в текстуры: шейдер рассыпает и собирает их от положения пальца. */
  function drawTitles(
    g: WebGL2RenderingContext,
    fontSize: number,
    pad: number,
    th: number,
  ) {
    const family = getComputedStyle(title).fontFamily;
    const max = geo.w - 32;
    items.forEach((item, i) => {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = Math.round(th * dpr);
      const x = c.getContext("2d")!;
      x.scale(dpr, dpr);
      let f = fontSize;
      const setFont = () => {
        x.font = `500 semi-condensed ${f}px ${family}`;
        if ("letterSpacing" in x) x.letterSpacing = `${-0.03 * f}px`;
      };
      setFont();
      const measure = (s: string) => x.measureText(s).width;
      let lines = [item.title.toUpperCase()];
      if (measure(lines[0]) > max) {
        // На узком экране — две строки с самым ровным переносом
        const words = lines[0].split(" ");
        if (geo.w < 700 && words.length > 1) {
          let best = Infinity;
          for (let k = 1; k < words.length; k++) {
            const pair = [
              words.slice(0, k).join(" "),
              words.slice(k).join(" "),
            ];
            const widest = Math.max(...pair.map(measure));
            if (widest < best) {
              best = widest;
              lines = pair;
            }
          }
        }
        const widest = Math.max(...lines.map(measure));
        if (widest > max) {
          f *= max / widest;
          setFont();
        }
      }
      x.fillStyle = INK;
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      lines.forEach((line, k) =>
        x.fillText(
          line,
          geo.w / 2,
          th - pad - f * 0.12 - (lines.length - 1 - k) * f * 0.92,
        ),
      );
      g.deleteTexture(titles[i]);
      titles[i] = texture(g);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    });
  }

  // ---------- Состояние движения ----------
  let pos = 0;
  let target = 0;
  let vel = 0;
  let current = 0;
  let drag: Drag | null = null;
  let bend = 0;
  let bendV = 0;
  let press = 0;
  let pressV = 0;
  let blur = 0;
  let finger: [number, number] = [0, 0];
  let intro = calm ? 1 : 0;
  let clock = 0;
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, a: 0, on: 0 };
  /** Круги от нажатия: x, y, возраст, сила */
  const ripples = Array.from({ length: 4 }, () => [0.5, 0.5, 0, 0]);
  let nextRipple = 0;

  function ripple(x: number, y: number, power: number) {
    if (calm) return;
    nextRipple = (nextRipple + 1) % ripples.length;
    ripples[nextRipple] = [x / geo.w, 1 - y / geo.h, 0, power];
  }

  const step = (d: number) => {
    target = Math.round(target) + d;
  };

  // ---------- Звук ----------
  // Обычный <audio>, без AudioContext: его iPhone глушит в беззвучном режиме
  const audio = new Audio();
  audio.preload = "none";
  /** Бас и верх трека, 30 пар байтов в секунду (scripts/audio-levels.mjs) */
  const levels = new Map<string, Uint8Array>();
  let track = "";
  let playing = false;
  let bass = 0;
  let treble = 0;

  function setPlaying(value: boolean) {
    if (playing === value) return;
    playing = value;
    cb.onPlaying(value);
  }

  function stop() {
    audio.pause();
    if (track) audio.currentTime = 0;
    progress.style.strokeDashoffset = "100";
    scrubber.setOpen(false);
    setPlaying(false);
  }

  const scrubber = createScrubber(seek, audio, calm, events.signal);
  audio.addEventListener(
    "play",
    () => {
      scrubber.setOpen(true);
      setPlaying(true);
    },
    on,
  );
  audio.addEventListener("pause", () => setPlaying(false), on);
  audio.addEventListener("ended", stop, on);

  async function loadLevels(src: string) {
    if (levels.has(src)) return;
    levels.set(src, new Uint8Array(0));
    const res = await fetch(src.replace(/\.mp3$/, ".levels"));
    if (res.ok) levels.set(src, new Uint8Array(await res.arrayBuffer()));
  }

  function toggle() {
    const item = items[current];
    if (!item.audio) return;
    if (playing) {
      audio.pause();
      return;
    }
    if (track !== item.audio) {
      track = item.audio;
      audio.src = track;
    }
    // Без уровней трек играет, просто обложка не двигается в такт
    loadLevels(track).catch(() => {});
    // play() — сразу в обработчике нажатия, иначе iOS его не разрешит
    audio.play().catch((error: DOMException) => {
      if (error.name === "AbortError") return;
      console.error(error);
      if (!dead) stop();
    });
  }

  /** Кнопка play: нажатие отдаётся кругом по обложке */
  function play() {
    if (items[current].audio) ripple(geo.cx, geo.cy, 0.55);
    toggle();
  }

  // ---------- Управление ----------
  const local = (e: PointerEvent): [number, number] => {
    const b = canvas.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  /** Точка в координатах центральной обложки: края на ±0.5 */
  const onCover = (x: number, y: number): [number, number] => [
    (x - geo.cx) / geo.s,
    -(y - geo.cy) / geo.s,
  ];

  root.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === " " && e.target === canvas) play();
      else return;
      e.preventDefault();
    },
    on,
  );
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button || !e.isPrimary) return;
      const [x, y] = local(e);
      tapped = false;
      drag = { x, pos, moved: 0, lastX: x, lastT: e.timeStamp, v: 0 };
      finger = onCover(x, y);
      canvas.setPointerCapture(e.pointerId);
    },
    on,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      const [x, y] = local(e);
      if (e.pointerType !== "touch") {
        pointer.tx = x / geo.w;
        pointer.ty = 1 - y / geo.h;
        pointer.on = 1;
      }
      if (!drag || !e.isPrimary) return;
      finger = onCover(x, y);
      const s = geo.s * 0.98;
      const dt = e.timeStamp - drag.lastT;
      drag.moved = Math.max(drag.moved, Math.abs(x - drag.x));
      if (dt > 0) {
        drag.v = 0.55 * drag.v - ((0.45 * (x - drag.lastX)) / s / dt) * 1000;
        drag.lastX = x;
        drag.lastT = e.timeStamp;
      }
      if (drag.moved > 5) target = drag.pos - (x - drag.x) / s;
    },
    on,
  );
  canvas.addEventListener("pointerleave", () => (pointer.on = 0), on);

  // Звук включаем по click, а не по pointerup: его iOS точно считает нажатием
  let tapped = false;
  canvas.addEventListener(
    "click",
    () => {
      if (tapped) toggle();
      tapped = false;
    },
    on,
  );

  const release = (e: PointerEvent) => {
    if (!drag || !e.isPrimary) return;
    const d = drag;
    const [x, y] = local(e);
    drag = null;
    if (d.moved <= 5) {
      target = Math.round(target);
      if (e.type !== "pointerup") return;
      const [cx, cy] = onCover(x, y);
      if (Math.abs(cy) > 0.56) return;
      ripple(x, y, 0.8);
      if (Math.abs(cx) < 0.5) tapped = true;
      else step(Math.sign(cx) * (Math.abs(cx) > 1.1 ? 2 : 1));
      return;
    }
    const v = e.timeStamp - d.lastT > 90 ? 0 : d.v;
    const from = Math.round(d.pos);
    target = clamp(
      Math.round(target + clamp(v * 0.2, -1.6, 1.6)),
      from - 3,
      from + 3,
    );
  };
  canvas.addEventListener("pointerup", release, on);
  canvas.addEventListener("pointercancel", release, on);

  // Тачпад: горизонтальный жест листает по одной, вертикальный остаётся скроллом страницы
  let wheelTimer = 0;
  let wheelLock = false;
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        target = Math.round(target);
        wheelLock = false;
      }, 90);
      if (wheelLock) return;
      const from = Math.round(target);
      target += (e.deltaX / geo.s) * 0.9;
      if (Math.abs(target - from) > 0.5) {
        target = from + Math.sign(e.deltaX);
        wheelLock = true;
      }
    },
    { passive: false, signal: events.signal },
  );

  // ---------- Кадр ----------
  let raf = 0;
  let last = 0;
  let slow = 0;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const raw = last ? (now - last) / 1000 : 0.016;
    const dt = clamp(raw, 0, 0.12);
    last = now;
    clock += dt;

    if (calm) {
      pos = target;
      vel = 0;
    } else {
      // Масса на пружине; мелкий шаг — чтобы вела себя одинаково при любом fps
      const stiffness = drag ? 560 : 88;
      const damping = drag ? 42 : 15.6;
      for (let rest = dt; rest > 0; rest -= 0.006) {
        const h = Math.min(rest, 0.006);
        vel += (stiffness * (target - pos) - damping * vel) * h;
        pos += vel * h;
        bendV +=
          (250 * (clamp(vel * 0.24, -1.15, 1.15) - bend) - 13 * bendV) * h;
        bend += bendV * h;
        pressV += (230 * ((drag ? 1 : 0) - press) - 17 * pressV) * h;
        press += pressV * h;
      }
      if (!drag && Math.abs(target - pos) < 0.0004 && Math.abs(vel) < 0.004) {
        pos = target;
        vel = 0;
      }
    }
    const speed = calm ? 0 : Math.min(Math.abs(vel) * 0.2, 1);
    blur += (speed - blur) * (1 - Math.exp(-dt / (speed > blur ? 0.05 : 0.16)));

    const near = Math.round(pos);
    const between = Math.min(1, Math.abs(pos - near) * 2);
    if (mod(near, n) !== current) {
      current = mod(near, n);
      stop();
      cb.onChange(current);
    }
    info.style.opacity = (1 - clamp((between - 0.2) / 0.55, 0, 1)).toFixed(3);

    let low = 0;
    let high = 0;
    // На паузе после перемотки кольцо тоже должно стоять на новом месте
    if (!audio.ended && audio.currentTime > 0) {
      const done = audio.currentTime / (audio.duration || Infinity);
      progress.style.strokeDashoffset = String(100 - 100 * clamp(done, 0, 1));
    }
    if (playing) {
      const at = Math.floor(audio.currentTime * 30) * 2;
      const data = levels.get(track);
      low = Math.max(0, (data?.[at] ?? 0) / 255 - 0.5) * 2;
      high = (data?.[at + 1] ?? 0) / 255;
    }
    bass += (low - bass) * (low > bass ? 0.55 : 0.12);
    treble += (high - treble) * 0.25;
    scrubber.frame(dt, levels.get(track), bass);

    if (!gl || !ready || !width) return;
    intro = Math.min(1, intro + dt / 1.6);
    const follow = 1 - Math.exp(-dt / 0.13);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;
    pointer.a +=
      ((calm ? 0 : pointer.on) - pointer.a) * (1 - Math.exp(-dt / 0.27));
    for (const r of ripples) if (r[3] > 0 && (r[2] += dt) > 1.6) r[3] = 0;
    draw(gl, near, between);

    // Медленное устройство: снижаем разрешение, а не плавность
    if (intro === 1 && raw < 0.1) {
      slow = slow * 0.96 + raw * 0.04;
      if (slow > 0.021 && dpr > 1.2) {
        dpr = Math.max(1.2, dpr - 0.4);
        slow = 0.012;
        size();
      }
    }
  }

  function draw(g: WebGL2RenderingContext, near: number, between: number) {
    const L = calm ? 0 : bass;
    const H = calm ? 0 : treble;
    g.bindFramebuffer(g.FRAMEBUFFER, msaa);
    g.viewport(0, 0, width, height);
    g.clearColor(0.047, 0.047, 0.043, 1);
    g.enable(g.DEPTH_TEST);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.useProgram(ribbon);
    g.bindVertexArray(grid);
    g.activeTexture(g.TEXTURE0);
    g.uniform1i(U.M, 0);
    g.uniform1f(U.B, bend);
    g.uniform1f(U.T, clock);
    g.uniform1f(U.L, L);
    g.uniform1f(U.H, H);
    g.uniform1f(U.P, press);
    g.uniform2f(U.F, finger[0], finger[1]);
    g.uniform2f(U.S, (2 * geo.s) / geo.w, (2 * geo.s) / geo.h);
    g.uniform1f(U.Cy, 1 - (2 * geo.cy) / geo.h);
    for (let i = 0; i < n; i++) {
      g.uniform1f(U.D, mod(i - pos + n / 2, n) - n / 2);
      g.uniform1i(U.K, covers[i] ? 0 : 1 + (i % 2));
      if (covers[i]) g.bindTexture(g.TEXTURE_2D, covers[i]);
      g.drawArrays(g.TRIANGLES, 0, GRID * GRID * 6);
    }
    g.bindFramebuffer(g.READ_FRAMEBUFFER, msaa);
    g.bindFramebuffer(g.DRAW_FRAMEBUFFER, resolve);
    g.blitFramebuffer(
      0,
      0,
      width,
      height,
      0,
      0,
      width,
      height,
      g.COLOR_BUFFER_BIT,
      g.NEAREST,
    );

    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.disable(g.DEPTH_TEST);
    g.useProgram(post);
    g.bindVertexArray(quad);
    g.bindTexture(g.TEXTURE_2D, scene);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, titles[current]);
    g.uniform1i(P.A, 0);
    g.uniform1i(P.X, 1);
    g.uniform2f(P.R, width, height);
    g.uniform2f(P.Pt, pointer.x, pointer.y);
    g.uniform1f(P.Pa, pointer.a);
    g.uniform1f(P.T, calm ? 0 : clock);
    g.uniform1f(P.I, (1 - intro) ** 3);
    const reveal = Math.min(1, intro / 0.45);
    g.uniform1f(P.Rv, reveal * reveal * (3 - 2 * reveal));
    g.uniform1f(P.V, blur);
    g.uniform1f(P.Vs, vel * 0.1);
    g.uniform1f(P.Q, between);
    g.uniform1f(P.Hs, H * L);
    g.uniform4fv(P.Ck, ripples.flat());
    g.uniform4f(P.Tr, (near - pos) * 0.06, geo.titleY, 1, geo.titleH);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }

  // ---------- Жизненный цикл ----------
  const start = () => {
    if (gl) void init(gl);
  };
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      ready = false;
    },
    on,
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      scene = color = depth = resolve = msaa = null;
      covers.fill(null);
      titles.fill(null);
      start();
    },
    on,
  );

  const resize = new ResizeObserver(size);
  resize.observe(root);
  // Обложки грузим на подходе к секции, кадры рисуем только пока она видна
  const approach = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      start();
    },
    { rootMargin: "100% 0px" },
  );
  approach.observe(root);
  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (entry.isIntersecting) raf = requestAnimationFrame(frame);
  });
  visible.observe(root);
  size();

  function destroy() {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(wheelTimer);
    events.abort();
    resize.disconnect();
    approach.disconnect();
    visible.disconnect();
    audio.pause();
    audio.removeAttribute("src");
    if (!gl) return;
    [scene, ...covers, ...titles].forEach((t) => gl.deleteTexture(t));
    gl.deleteRenderbuffer(color);
    gl.deleteRenderbuffer(depth);
    gl.deleteFramebuffer(resolve);
    gl.deleteFramebuffer(msaa);
  }

  return { step, play, destroy };
}
