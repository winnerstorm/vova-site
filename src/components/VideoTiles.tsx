"use client";

import Link from "next/link";
import { useState } from "react";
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

/**
 * Ролики плитками по две в ряд. Под курсором (на телефоне — по тапу) плитка раскрывается
 * в светлую карточку, соседняя ужимается, текст появляется построчно. Играет — только раскрытая.
 */
export function VideoTiles({ tiles, label }: { tiles: VideoTile[]; label: string }) {
  const [active, setActive] = useState(tiles[0]?.slug);
  const rows = Array.from({ length: Math.ceil(tiles.length / 2) }, (_, i) =>
    tiles.slice(i * 2, i * 2 + 2),
  );

  return rows.map((row) => (
    <div key={row[0].slug} className="vtiles">
      {row.map((tile) => {
        const open = tile.slug === active;
        return (
          <article
            key={tile.slug}
            className={open ? "video-card vtile is-open" : "video-card vtile"}
            // Пока ролик играет, наведение ничего не переключает — плитка не уезжает из-под него
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              if (document.querySelector(".videos video, .videos iframe")) return;
              setActive(tile.slug);
            }}
            onClickCapture={(e) => {
              if (open) return;
              e.preventDefault();
              e.stopPropagation();
              setActive(tile.slug);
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
              onFocus={() => setActive(tile.slug)}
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
}
