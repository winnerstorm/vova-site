"use client";

import { useEffect } from "react";

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Пишет прогресс скролла первого экрана в CSS-переменную --p (0 → 1 за первый экран прокрутки)
 * и запускает видео (если оно есть) только когда оно реально видно.
 */
export function HeroScroll() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>(".hero");
    const video = section?.querySelector("video");
    if (!section) return;

    let raf = 0;
    let playing = false;

    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = Math.min(Math.max(-rect.top / vh, 0), 1);
      section.style.setProperty("--p", easeInOut(raw).toFixed(4));

      if (!video) return; // вместо шоурила — кольцо, см. HeroOrb
      const shouldPlay = raw > 0.01 && rect.bottom > 0;
      if (shouldPlay && !playing) {
        playing = true;
        video.play().catch(() => (playing = false));
      } else if (!shouldPlay && playing) {
        playing = false;
        video.pause();
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}
