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
  href: string;
};

/** Та же граница, что у телефонной раскладки .vstrip в globals.css */
const PHONE = "(max-width: 640px)";

/**
 * Ролики раскрывающимися карточками; текст появляется построчно, играет только раскрытая.
 * Компьютер: плитки по две в ряд, раскрывается та, что под курсором, соседняя ужимается.
 * Телефон: ряд, который листают пальцем; раскрывается та, что в центре.
 */
export function VideoTiles({ tiles, label }: { tiles: VideoTile[]; label: string }) {
  const [active, setActive] = useState<string | undefined>(tiles[0]?.slug);
  const strip = useRef<HTMLDivElement>(null);
  const rows = Array.from({ length: Math.ceil(tiles.length / 2) }, (_, i) =>
    tiles.slice(i * 2, i * 2 + 2),
  );

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const phone = matchMedia(PHONE);
    let raf = 0;
    let seen = false;

    const pick = () => {
      raf = 0;
      if (!phone.matches || !seen) return;
      const middle = el.getBoundingClientRect().left + el.clientWidth / 2;
      let best: HTMLElement | undefined;
      let min = Infinity;
      el.querySelectorAll<HTMLElement>(".vtile").forEach((tile) => {
        const r = tile.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - middle);
        if (d < min) [min, best] = [d, tile];
      });
      if (!best) return;
      // Уехали от играющего ролика — он закрывается
      const player = el.querySelector("video, iframe");
      if (player && !best.contains(player)) {
        window.dispatchEvent(new CustomEvent("video-open", { detail: "" }));
      }
      setActive(best.dataset.slug);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    // Первая карточка раскрывается на глазах — когда ряд показался на экране
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!phone.matches || seen) return;
        if (entry.isIntersecting) {
          seen = true;
          pick();
        } else setActive(undefined);
      },
      { threshold: 0.6 },
    );
    visible.observe(el);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      visible.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  function open(slug: string, tile: HTMLElement) {
    const el = strip.current;
    if (!el || !matchMedia(PHONE).matches) return setActive(slug);
    const [a, b] = [el.getBoundingClientRect(), tile.getBoundingClientRect()];
    el.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: "smooth" });
  }

  return (
    <div ref={strip} className="vstrip">
      {rows.map((row) => (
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
                  if (e.pointerType !== "mouse" || matchMedia(PHONE).matches) return;
                  if (document.querySelector(".videos video, .videos iframe")) return;
                  setActive(tile.slug);
                }}
                onClickCapture={(e) => {
                  if (isOpen) return;
                  e.preventDefault();
                  e.stopPropagation();
                  open(tile.slug, e.currentTarget);
                }}
              >
                <VideoCard
                  video={tile.video}
                  name={`${tile.artist}, ${tile.title}`}
                  poster={tile.poster}
                  label={label}
                />
                <Link
                  href={tile.href}
                  className="works__link vtile__info"
                  onFocus={() => {
                    if (!matchMedia(PHONE).matches) setActive(tile.slug);
                  }}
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
      ))}
    </div>
  );
}
