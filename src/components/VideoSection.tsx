import { videoGroups, videoPoster } from "@/config/cases";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { VideoTiles } from "./VideoTiles";

/**
 * Секция «Видео»: мозаики от края до края экрана, сверху музыка, под ней кино и игры.
 * Каждый ролик ведёт и на страницу кейса.
 */
export function VideoSection({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <div className="videos">
      {videoGroups.map((g) => (
        <div key={g.key} className={`videos__col videos__col--${g.key}`}>
          <h3 className="videos__title">{t.ui.videoGroups[g.key]}</h3>
          <VideoTiles
            label={t.ui.watchVideo}
            lead={g.lead}
            tiles={g.cases.map((c) => ({
              slug: c.slug,
              video: c.video,
              artist: c.artist,
              title: c.title,
              roles: c.roles[locale],
              poster: videoPoster(c),
              focus: c.posterFocus,
              href: localizePath(locale, `/work/${c.slug}/`),
            }))}
          />
        </div>
      ))}
    </div>
  );
}
