"use client";

import { useEffect } from "react";

/**
 * Пишет прогресс прокрутки первого экрана в CSS-переменную --p: 0 — экран открыт,
 * 1 — экран вот-вот уедет вверх. Значение догоняет прокрутку плавно, чтобы колесо мыши
 * не двигало буквы рывками.
 */
export function HeroScroll() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(".hero");
    if (!section) return;
    const instant = matchMedia("(prefers-reduced-motion: reduce)");

    let raf = 0;
    let last = 0;
    let shown = -1;

    const tick = (now: number) => {
      const { top, height } = section.getBoundingClientRect();
      const target = Math.min(Math.max(-top / (height - window.innerHeight), 0), 1);
      const dt = last ? Math.min(now - last, 64) : 16;
      const gap = target - shown;
      const done = shown < 0 || instant.matches || Math.abs(gap) < 0.001;
      shown = done ? target : shown + gap * (1 - Math.exp(-dt / 90));
      section.style.setProperty("--p", shown.toFixed(4));
      last = done ? 0 : now;
      raf = done ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  return null;
}
