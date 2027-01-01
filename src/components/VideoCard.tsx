"use client";

import { useEffect, useId, useState } from "react";
import type { CaseVideo } from "@/config/cases";

type Props = {
  video: CaseVideo;
  name: string;
  poster: string;
  focus?: string;
  label: string;
};

/** Превью ролика; плеер (YouTube или файл) загружается только по нажатию. */
export function VideoCard({ video, name, poster, focus, label }: Props) {
  const [open, setOpen] = useState(false);
  const id = useId();

  // Одновременно открыт только один плеер
  useEffect(() => {
    const close = (e: Event) => (e as CustomEvent<string>).detail !== id && setOpen(false);
    window.addEventListener("video-open", close);
    return () => window.removeEventListener("video-open", close);
  }, [id]);
  const show = () => {
    document.querySelectorAll("audio").forEach((a) => a.pause());
    window.dispatchEvent(new CustomEvent("video-open", { detail: id }));
    setOpen(true);
  };

  return (
    <div className="video-card__frame">
      {open && video.type === "file" ? (
        <video
          src={video.src}
          poster={poster}
          aria-label={name}
          controls
          autoPlay
          playsInline
          controlsList={video.noDownload ? "nodownload" : undefined}
          disablePictureInPicture={video.noDownload}
          onContextMenu={video.noDownload ? (e) => e.preventDefault() : undefined}
        />
      ) : open && video.type === "youtube" ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1`}
          title={name}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" aria-label={`${label}: ${name}`} onClick={show}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt=""
            width={1280}
            height={720}
            loading="lazy"
            style={{ objectPosition: focus }}
          />
          <svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="29" />
            <path d="M25 20l16 10-16 10z" />
          </svg>
        </button>
      )}
    </div>
  );
}
