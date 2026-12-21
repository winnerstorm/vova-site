import { videoGroups, videoPoster } from "@/config/cases";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { VideoReel, type ReelItem } from "./VideoReel";

/** Секция «Видео»: лента роликов по категориям, каждый ведёт и на страницу своего кейса. */
export function VideoSection({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const groups = videoGroups.filter((g) => g.cases.length > 0);
  const items: ReelItem[] = groups.flatMap((g) =>
    g.cases.map((c) => ({
      slug: c.slug,
      group: g.key,
      video: c.video,
      poster: videoPoster(c),
      artist: c.artist,
      title: c.title,
      roles: c.roles[locale].join(" · "),
      href: localizePath(locale, `/work/${c.slug}/`),
    })),
  );

  return (
    <VideoReel
      items={items}
      groups={groups.map((g) => ({
        key: g.key,
        label: t.ui.videoGroups[g.key],
      }))}
      labels={{
        watch: t.ui.watchVideo,
        previous: t.ui.previousVideo,
        next: t.ui.nextVideo,
        reel: t.ui.videoReel,
      }}
    />
  );
}
