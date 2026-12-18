import { sections, type SectionId } from "@/config/sections";
import { site } from "@/config/site";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ScrollSync } from "./ScrollSync";
import { Hero } from "./Hero";
import { WorkList } from "./WorkList";
import { VideoSection } from "./VideoSection";
import { AboutSection } from "./AboutSection";
import { ContactSection } from "./ContactSection";

/**
 * Вся одностраничная раскладка. Рендерится на каждом роуте секции;
 * `active` определяет, к какой секции прокрутить и чей заголовок станет <h1>
 * (у каждого роута свой уникальный h1 + title + description).
 */
export function OnePage({ locale, active }: { locale: Locale; active: SectionId }) {
  const t = getDictionary(locale);
  const routes = sections.map(({ id, path }) => ({
    id,
    path: localizePath(locale, path),
    title: id === "home" ? t.sections[id].title : `${t.sections[id].title} | ${site.name}`,
  }));

  return (
    <main className="onepage">
      {sections.map((s) => {
        if (s.id === "home") return <Hero key={s.id} locale={locale} isH1={active === "home"} />;
        const Heading = s.id === active ? "h1" : "h2";
        return (
          <section
            key={s.id}
            id={s.id}
            data-section={s.id}
            aria-labelledby={`${s.id}-title`}
            className={`section section--${s.id}`}
          >
            <Heading id={`${s.id}-title`} className="section__title">
              {t.sections[s.id].heading}
            </Heading>
            {s.id === "work" && <WorkList locale={locale} />}
            {s.id === "video" && <VideoSection locale={locale} />}
            {s.id === "about" && <AboutSection locale={locale} />}
            {s.id === "contact" && <ContactSection locale={locale} />}
          </section>
        );
      })}
      <ScrollSync active={active} routes={routes} />
    </main>
  );
}
