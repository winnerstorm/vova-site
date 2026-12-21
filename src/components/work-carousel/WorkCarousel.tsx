"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createCarousel, type CarouselItem } from "./engine";
import "./WorkCarousel.css";

export type WorkCarouselItem = CarouselItem & {
  slug: string;
  href: string;
  artist: string;
  roles: string[];
};

type Props = {
  items: WorkCarouselItem[];
  labels: {
    play: string;
    pause: string;
    previous: string;
    next: string;
    carousel: string;
    seek: string;
  };
};

/** Карусель работ: WebGL-лента обложек, под ней название, артист, роли и play. */
export function WorkCarousel({ items, labels }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const info = useRef<HTMLDivElement>(null);
  const progress = useRef<SVGCircleElement>(null);
  const seek = useRef<HTMLDivElement>(null);
  const wave = useRef<HTMLCanvasElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const total = useRef<HTMLSpanElement>(null);
  const carousel = useRef<ReturnType<typeof createCarousel> | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const instance = createCarousel(
      {
        root: root.current!,
        canvas: canvas.current!,
        slot: slot.current!,
        title: title.current!,
        info: info.current!,
        progress: progress.current!,
        seek: {
          box: seek.current!,
          canvas: wave.current!,
          now: now.current!,
          total: total.current!,
        },
      },
      items,
      { onChange: setIndex, onPlaying: setPlaying },
    );
    carousel.current = instance;
    return () => {
      instance.destroy();
      carousel.current = null;
      setIndex(0);
      setPlaying(false);
    };
  }, [items]);

  const item = items[index];
  const action = playing ? labels.pause : labels.play;

  return (
    <div className="carousel" ref={root}>
      <canvas
        ref={canvas}
        className="carousel__canvas"
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={labels.carousel}
      />
      <div className="carousel__slot" ref={slot}>
        {/* Видна только без WebGL */}
        {item.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.cover} alt="" loading="lazy" />
        )}
      </div>
      <p className="carousel__title" ref={title}>
        {item.title}
      </p>
      <div className="carousel__info" ref={info} aria-live="polite">
        <Link href={item.href} className="carousel__link">
          {item.artist}
        </Link>
        <p className="carousel__roles" lang="en">
          {item.roles.map((role, i) => (
            <span key={role}>
              {i ? role.toLowerCase() : role}
              {i < item.roles.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      </div>
      <div
        className="carousel__seek"
        ref={seek}
        role="slider"
        tabIndex={-1}
        aria-hidden="true"
        aria-label={`${labels.seek}: ${item.artist}, ${item.title}`}
        aria-valuemin={0}
        aria-valuemax={0}
        aria-valuenow={0}
      >
        <span className="carousel__time" ref={now} />
        <canvas ref={wave} className="carousel__wave" />
        <span className="carousel__time" ref={total} />
      </div>
      <div className="carousel__controls">
        <button
          type="button"
          className="carousel__nav"
          aria-label={labels.previous}
          onClick={() => carousel.current?.step(-1)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            aria-hidden="true"
          >
            <path d="M12.5 4l-6 6 6 6" />
          </svg>
        </button>
        <button
          type="button"
          className="carousel__play"
          disabled={!item.audio}
          aria-label={`${action}: ${item.artist}, ${item.title}`}
          onClick={() => carousel.current?.play()}
        >
          <svg
            className="carousel__ring"
            viewBox="0 0 60 60"
            aria-hidden="true"
          >
            <circle cx="30" cy="30" r="29" />
            <circle
              ref={progress}
              className="carousel__progress"
              cx="30"
              cy="30"
              r="29"
              pathLength={100}
            />
          </svg>
          <svg
            width="18"
            height="18"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 2l10 6-10 6z"}
            />
          </svg>
        </button>
        <button
          type="button"
          className="carousel__nav"
          aria-label={labels.next}
          onClick={() => carousel.current?.step(1)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            aria-hidden="true"
          >
            <path d="M7.5 4l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
