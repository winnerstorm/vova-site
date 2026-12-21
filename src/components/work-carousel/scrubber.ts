/** Перемотка под каруселью: волна трека из тех же уровней, по которым двигается обложка. */

const BAR = 3;
const GAP = 3;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const time = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export type ScrubberElements = {
  box: HTMLElement;
  canvas: HTMLCanvasElement;
  now: HTMLElement;
  total: HTMLElement;
};

export function createScrubber(
  { box, canvas, now, total }: ScrubberElements,
  audio: HTMLAudioElement,
  calm: boolean,
  signal: AbortSignal,
) {
  const g = canvas.getContext("2d")!;
  let w = 0;
  let h = 0;
  let open = false;
  let appear = 0;
  let lift = 0; // палец на волне: столбики поднимаются
  let finger = 0; // 0…1
  let dragging = false;
  let peaks: number[] = [];
  let peaksFor = "";
  let second = -1;

  const duration = () => (Number.isFinite(audio.duration) ? audio.duration : 0);
  const bars = () => Math.max(1, Math.floor((w + GAP) / (BAR + GAP)));

  function build(data: Uint8Array | undefined, n: number) {
    const key = `${audio.src}|${n}|${data?.length ?? 0}`;
    if (key === peaksFor) return;
    peaksFor = key;
    const frames = (data?.length ?? 0) >> 1;
    if (!data || !frames) {
      peaks = Array(n).fill(0.3);
      return;
    }
    const raw = Array.from({ length: n }, (_, i) => {
      const from = Math.floor((i / n) * frames);
      const to = Math.max(from + 1, Math.floor(((i + 1) / n) * frames));
      let sum = 0;
      for (let k = from; k < to; k++) sum += data[2 * k] + data[2 * k + 1];
      return sum / (to - from);
    });
    const lo = Math.min(...raw);
    const span = Math.max(...raw) - lo || 1;
    peaks = raw.map((v) => 0.14 + 0.86 * ((v - lo) / span) ** 1.6);
  }

  function setOpen(value: boolean) {
    if (open === value) return;
    open = value;
    box.classList.toggle("carousel__seek--open", value);
    box.tabIndex = value ? 0 : -1;
    box.setAttribute("aria-hidden", String(!value));
    if (!value) {
      dragging = false;
      box.classList.remove("carousel__seek--drag");
    }
  }

  function seek(fraction: number) {
    const d = duration();
    if (d) audio.currentTime = clamp(fraction, 0, 0.999) * d;
  }

  const at = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    return clamp((e.clientX - b.left) / b.width, 0, 1);
  };
  const end = () => {
    dragging = false;
    box.classList.remove("carousel__seek--drag");
  };
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (!open || e.button || !e.isPrimary) return;
      dragging = true;
      finger = at(e);
      box.classList.add("carousel__seek--drag");
      box.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  box.addEventListener(
    "pointermove",
    (e) => dragging && e.isPrimary && (finger = at(e)),
    { signal },
  );
  box.addEventListener(
    "pointerup",
    (e) => {
      if (!dragging || !e.isPrimary) return;
      finger = at(e);
      seek(finger);
      end();
    },
    { signal },
  );
  // Вертикальный свайп уходит в скролл страницы — перемотку отменяем
  box.addEventListener("pointercancel", end, { signal });
  box.addEventListener(
    "keydown",
    (e) => {
      const d = duration();
      const jump = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[
        e.key
      ];
      if (jump !== undefined)
        audio.currentTime = clamp(audio.currentTime + jump, 0, d);
      else if (e.key === "Home") seek(0);
      else if (e.key !== "End") return;
      else seek(1);
      e.preventDefault();
      e.stopPropagation(); // стрелки здесь не листают карусель
    },
    { signal },
  );

  function size() {
    const b = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = b.width;
    h = b.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(dt: number, data: Uint8Array | undefined, bass: number) {
    appear = calm
      ? +open
      : clamp(appear + (open ? dt / 0.7 : -dt / 0.25), 0, 1);
    lift += ((dragging ? 1 : 0) - lift) * (calm ? 1 : 1 - Math.exp(-dt / 0.09));
    if (!w) return;
    g.clearRect(0, 0, w, h);
    if (!appear) return;
    const n = bars();
    build(data, n);
    const d = duration();
    const played = dragging ? finger : d ? audio.currentTime / d : 0;
    const style = getComputedStyle(box);
    const accent = style.getPropertyValue("--accent");
    const rest = style.getPropertyValue("--muted");
    const left = (w - (n * (BAR + GAP) - GAP)) / 2;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n;
      // Волна поднимается от начала к концу
      const up = clamp(appear * 1.8 - x * 0.8, 0, 1);
      const rise = 1 - (1 - up) ** 3;
      const near = Math.exp(-(((i - played * n) / 3.2) ** 2));
      const beat = calm ? 0 : near * bass * 0.55;
      const swell = lift * Math.exp(-(((i - finger * n) / 4) ** 2)) * 0.75;
      const tall = clamp(peaks[i] * 0.62 * (1 + beat) + swell * 0.5, 0, 1);
      const bar = Math.max(BAR, tall * h * rise);
      const fill = clamp(played * n - i, 0, 1);
      const bx = left + i * (BAR + GAP);
      g.beginPath();
      g.roundRect(bx, (h - bar) / 2, BAR, bar, BAR / 2);
      g.globalAlpha = 0.4 * up;
      g.fillStyle = rest;
      g.fill();
      if (fill > 0) {
        g.globalAlpha = up * fill;
        g.fillStyle = accent;
        g.fill();
      }
    }
    g.globalAlpha = 1;

    const shown = Math.floor(played * d);
    if (shown !== second) {
      second = shown;
      now.textContent = time(shown);
      total.textContent = time(d);
      box.setAttribute("aria-valuemax", String(Math.floor(d)));
      box.setAttribute("aria-valuenow", String(shown));
      box.setAttribute("aria-valuetext", `${time(shown)} / ${time(d)}`);
    }
    box.style.setProperty("--at", `${clamp(played, 0, 1) * 100}%`);
  }

  return { frame, size, setOpen };
}
