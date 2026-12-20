/**
 * Уровни баса и верха для анимации карусели: public/audio/<трек>.mp3 → <трек>.levels
 * (30 пар байтов в секунду). Запускать после добавления или замены трека, нужен ffmpeg:
 *   bun scripts/audio-levels.mjs
 */
import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";

const RATE = 22050;
const SIZE = 512;
const FPS = 30;
const SMOOTH = 0.52;
const DIR = "public/audio/";

const blackman = Float64Array.from({ length: SIZE }, (_, i) => {
  const a = (2 * Math.PI * i) / SIZE;
  return 0.42 - 0.5 * Math.cos(a) + 0.08 * Math.cos(2 * a);
});

function magnitudes(samples, at) {
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  for (let i = 0, j = 0; i < SIZE; i++) {
    re[j] = (samples[at + i] ?? 0) * blackman[i];
    let bit = SIZE >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
  }
  for (let len = 2; len <= SIZE; len <<= 1) {
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos((-2 * Math.PI * k) / len);
      const s = Math.sin((-2 * Math.PI * k) / len);
      for (let a = k; a < SIZE; a += len) {
        const b = a + len / 2;
        const x = re[b] * c - im[b] * s;
        const y = re[b] * s + im[b] * c;
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
    }
  }
  return Float64Array.from({ length: SIZE / 2 }, (_, i) => Math.hypot(re[i], im[i]) / SIZE);
}

/** Громкость от −100 до −30 дБ → 0…255 */
const level = (m) => Math.min(255, Math.max(0, ((20 * Math.log10(m || 1e-9) + 100) / 70) * 255));

for (const file of readdirSync(DIR).filter((f) => f.endsWith(".mp3"))) {
  const raw = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", DIR + file, "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"],
    { maxBuffer: 1 << 28 },
  );
  const samples = new Float32Array(new Uint8Array(raw).buffer);
  const frames = Math.floor((samples.length / RATE) * FPS);
  const out = new Uint8Array(frames * 2);
  const smooth = new Float64Array(SIZE / 2);
  for (let f = 0; f < frames; f++) {
    const now = magnitudes(samples, Math.round((f * RATE) / FPS));
    let low = 0;
    let high = 0;
    for (let i = 1; i < 160; i++) {
      smooth[i] = SMOOTH * smooth[i] + (1 - SMOOTH) * now[i];
      if (i < 5) low += level(smooth[i]) / 4;
      else if (i >= 40) high += level(smooth[i]) / 120;
    }
    out[f * 2] = low;
    out[f * 2 + 1] = high;
  }
  writeFileSync(DIR + file.replace(/\.mp3$/, ".levels"), out);
  console.log(file, frames, "max", Math.max(...out.filter((_, i) => !(i % 2))), Math.max(...out.filter((_, i) => i % 2)));
}
