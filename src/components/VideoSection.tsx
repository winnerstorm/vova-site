import Link from "next/link";
import { videoCases } from "@/config/cases";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { VideoCard } from "./VideoCard";

/** Секция «Видео»: ролики с YouTube, каждый ведёт и на страницу своего кейса. */
export function VideoSection({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <ul className="videos">
      {videoCases.map((c) => (
        <li key={c.slug} className="video-card">
          <VideoCard
            id={c.video.id}
            name={`${c.artist} — ${c.title}`}
            poster={`/video/${c.slug}.jpg`}
            label={t.ui.watchVideo}
          />
          <Link href={localizePath(locale, `/work/${c.slug}/`)} className="works__link">
            <span className="case__meta">{c.artist}</span>
            <span className="works__title">{c.title}</span>
            <span className="works__roles">{c.roles[locale].join(" · ")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
