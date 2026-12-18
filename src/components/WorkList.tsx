import Link from "next/link";
import { carouselCases } from "@/config/cases";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { WorkCarousel, type WorkCarouselItem } from "./work-carousel/WorkCarousel";

const GROUPS = ["artists", "picture"] as const;

const carouselItems = (locale: Locale): WorkCarouselItem[] =>
  carouselCases.map((c) => ({
    slug: c.slug,
    href: localizePath(locale, `/work/${c.slug}/`),
    title: c.title.replace(/ \(Live\)$/, ""),
    artist: c.artist,
    // Подписи в карусели — на английском в обеих версиях сайта
    roles: c.roles.en,
    cover: c.cover,
    audio: c.audio,
  }));

/** Секция «Кейсы»: вступление, карусель и список ссылок на страницы кейсов (SEO, скринридеры). */
export function WorkList({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);

  return (
    <div className="works">
      <p className="lead">{t.content.work.lead}</p>
      <WorkCarousel items={carouselItems(locale)} labels={t.ui} />
      <div className="works__index">
        {GROUPS.map((group) => (
          <div key={group} className="works__group">
            <h3 className="works__group-title">{t.content.work.groups[group]}</h3>
            <ul>
              {carouselCases
                .filter((c) => c.group === group)
                .map((c) => (
                  <li key={c.slug} className="works__item">
                    <Link href={localizePath(locale, `/work/${c.slug}/`)} className="works__link">
                      <span className="case__meta">{c.artist}</span>
                      <span className="works__title">{c.title}</span>
                      <span className="works__roles">{c.roles[locale].join(" · ")}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
