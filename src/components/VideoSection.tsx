import Link from "next/link";
import { videoGroups, videoPoster } from "@/config/cases";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { VideoCard } from "./VideoCard";

/** Секция «Видео»: две колонки — музыка и кино/игры; каждый ролик ведёт и на страницу кейса. */
export function VideoSection({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <div className="videos">
      {videoGroups.map((g) => (
        <div key={g.key} className="videos__col">
          <h3 className="videos__title">{t.ui.videoGroups[g.key]}</h3>
          {g.cases.map((c) => (
            <article key={c.slug} className="video-card">
              <VideoCard
                video={c.video}
                name={`${c.artist}, ${c.title}`}
                poster={videoPoster(c)}
                label={t.ui.watchVideo}
              />
              <Link href={localizePath(locale, `/work/${c.slug}/`)} className="works__link">
                <span className="case__meta">{c.artist}</span>
                <span className="works__title">{c.title}</span>
                <span className="works__roles">{c.roles[locale].join(" · ")}</span>
              </Link>
            </article>
          ))}
        </div>
      ))}
    </div>
  );
}
