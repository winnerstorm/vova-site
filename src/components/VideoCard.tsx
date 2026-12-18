"use client";

import { useState } from "react";

type Props = { id: string; name: string; poster: string; label: string };

/** Превью ролика; плеер YouTube загружается только по нажатию. */
export function VideoCard({ id, name, poster, label }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="video-card__frame">
      {open ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`}
          title={name}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" aria-label={`${label}: ${name}`} onClick={() => setOpen(true)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" width={1280} height={720} loading="lazy" />
          <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="29" />
            <path d="M25 20l16 10-16 10z" />
          </svg>
        </button>
      )}
    </div>
  );
}
