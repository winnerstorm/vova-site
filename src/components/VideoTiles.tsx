"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CaseVideo } from "@/config/cases";
import { VideoCard } from "./VideoCard";

export type VideoTile = {
  slug: string;
  video: CaseVideo;
  artist: string;
  title: string;
  roles: string[];
  poster: string;
  focus?: string;
  href: string;
};

/** Та же граница, что у телефонной раскладки в globals.css */
const PHONE = "(max-width: 640px)";
/**
 * Ролики мозаикой, по две плитки в ряд (при нечётном числе первая — одна). Одна всегда раскрыта в светлую карточку, соседние
 * ужимаются; высота мозаики постоянна. Текст появляется построчно, играет только раскрытая.
 * Компьютер: раскрывается плитка под курсором.
 * На компьютере каждые два ряда сливаются в один, от края до края экрана (.vtiles-merge).
 * Телефон: плитки раскрываются по очереди, пока мозаика едет по экрану, или по тапу.
 */
export function VideoTiles({ tiles, label }: { tiles: VideoTile[]; label: string }) {
  const [active, setActive] = useState<string | undefined>(tiles[0]?.slug);
  const mosaic = useRef<HTMLDivElement>(null);
  /** Плитку выбрали тапом: прокрутка её не меняет, пока мозаика не уйдёт с экрана */
  const picked = useRef(false);
  // Нечётное число роликов: первый занимает ряд целиком, чтобы внизу не было дыры
  const solo = tiles.length % 2;
  const rows = Array.from({ length: Math.ceil(tiles.length / 2) }, (_, i) =>
    tiles.slice(Math.max(i * 2 - solo, 0), i * 2 + 2 - solo),
  );

  useEffect(() => {
    const el = mosaic.current;
    if (!el) return;
    const phone = matchMedia(PHONE);
    let raf = 0;

    const update = () => {
      raf = 0;
      if (!phone.matches) return;
      const { top, bottom } = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (bottom < 0 || top > vh) picked.current = false;
      if (picked.current || el.querySelector("video, iframe")) return;
      // Змейкой: слева, справа, слева… Единственный ряд — обе плитки по очереди.
      // Шаг считается от края мозаики, а не от плиток: их движение на выбор не влияет
      const lines = [...el.querySelectorAll(".vtiles")];
      const steps =
        lines.length > 1
          ? lines.map((l, i) => l.children[i % l.children.length])
          : [...lines[0].children];
      const progress = (vh * 0.6 - top) / (vh * 0.7);
      const step = Math.min(Math.max(Math.floor(progress * steps.length), 0), steps.length - 1);
      setActive((steps[step] as HTMLElement).dataset.slug);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const grid = rows.map((row) => (
    <div key={row[0].slug} className="vtiles">
      {row.map((tile) => {
        const isOpen = tile.slug === active;
        return (
          <article
            key={tile.slug}
            data-slug={tile.slug}
            className={isOpen ? "video-card vtile is-open" : "video-card vtile"}
            // Пока ролик играет, наведение ничего не переключает — плитка не уезжает из-под него
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse" || isOpen) return;
              if (document.querySelector(".videos video, .videos iframe")) return;
              setActive(tile.slug);
            }}
            onClickCapture={(e) => {
              if (isOpen) return;
              e.preventDefault();
              e.stopPropagation();
              picked.current = true;
              setActive(tile.slug);
            }}
          >
            <VideoCard
              video={tile.video}
              name={`${tile.artist}, ${tile.title}`}
              poster={tile.poster}
              focus={tile.focus}
              label={label}
            />
            <Link
              href={tile.href}
              className="works__link vtile__info"
              onFocus={() => !isOpen && setActive(tile.slug)}
            >
              <span className="case__meta">{tile.artist}</span>
              <span className="works__title">{tile.title}</span>
              <span className="vtile__roles">
                {tile.roles.map((role, i) => (
                  <span key={role} style={{ "--i": i } as React.CSSProperties}>
                    {role}
                  </span>
                ))}
              </span>
            </Link>
          </article>
        );
      })}
    </div>
  ));

  return (
    <div ref={mosaic} className="vmosaic">
      {grid.map((_, i) =>
        i % 2 ? null : (
          <div key={i} className="vtiles-merge">
            {grid.slice(i, i + 2)}
          </div>
        ),
      )}
    </div>
  );
}
