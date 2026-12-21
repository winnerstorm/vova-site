"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CaseVideo } from "@/config/cases";
import { VideoCard } from "./VideoCard";

export type ReelItem = {
  slug: string;
  group: string;
  video: CaseVideo;
  poster: string;
  artist: string;
  title: string;
  roles: string;
  href: string;
};

type Props = {
  items: ReelItem[];
  groups: { key: string; label: string }[];
  labels: { watch: string; previous: string; next: string; reel: string };
};

/**
 * Лента роликов: крупный ролик в центре, соседи выглядывают по краям.
 * Листается пальцем, стрелками и кнопками категорий; ролик, ушедший из центра, останавливается.
 */
export function VideoReel({ items, groups, labels }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const go = useCallback((i: number) => {
    const el = track.current?.children[i] as HTMLElement | undefined;
    if (!el || !track.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left =
      el.offsetLeft - (track.current.clientWidth - el.offsetWidth) / 2;
    track.current.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mid = t.scrollLeft + t.clientWidth / 2;
        let best = 0;
        let dist = Infinity;
        [...t.children].forEach((c, i) => {
          const el = c as HTMLElement;
          const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
          if (d < dist) {
            dist = d;
            best = i;
          }
        });
        setActive(best);
      });
    };
    t.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      t.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const current = items[active];
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className="reel"
      aria-roledescription="carousel"
      aria-label={labels.reel}
    >
      <div className="reel__bar">
        <div className="reel__groups">
          {groups.map((g) => (
            <button
              key={g.key}
              type="button"
              className="reel__group"
              aria-pressed={current?.group === g.key}
              onClick={() => go(items.findIndex((it) => it.group === g.key))}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="reel__nav">
          <span className="reel__count" aria-live="polite">
            {pad(active + 1)} / {pad(items.length)}
          </span>
          <button
            type="button"
            className="reel__arrow"
            aria-label={labels.previous}
            disabled={active === 0}
            onClick={() => go(active - 1)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button
            type="button"
            className="reel__arrow"
            aria-label={labels.next}
            disabled={active === items.length - 1}
            onClick={() => go(active + 1)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={track}
        className="reel__track"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            go(Math.min(active + 1, items.length - 1));
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(Math.max(active - 1, 0));
          }
        }}
      >
        {items.map((it, i) => {
          const isActive = i === active;
          const group = groups.find((g) => g.key === it.group)?.label;
          return (
            <article
              key={it.slug}
              className="reel__slide video-card"
              data-active={isActive}
              aria-roledescription="slide"
              aria-label={`${pad(i + 1)} / ${pad(items.length)}: ${it.artist} — ${it.title}`}
              onClickCapture={(e) => {
                // Боковой ролик сначала едет в центр, играет только центральный
                if (
                  !isActive &&
                  (e.target as HTMLElement).closest(".video-card__frame")
                ) {
                  e.preventDefault();
                  e.stopPropagation();
                  go(i);
                }
              }}
            >
              <VideoCard
                key={isActive ? "on" : "off"}
                video={it.video}
                name={`${it.artist} — ${it.title}`}
                poster={it.poster}
                label={labels.watch}
              />
              <Link
                href={it.href}
                className="works__link"
                tabIndex={isActive ? 0 : -1}
              >
                <span className="case__meta">
                  {group} · {it.artist}
                </span>
                <span className="works__title">{it.title}</span>
                <span className="works__roles">{it.roles}</span>
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
