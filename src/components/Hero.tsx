import { site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { HeroOrb } from "./HeroOrb";
import { HeroScroll } from "./HeroScroll";
import { HeroWarp } from "./HeroWarp";

/**
 * Первый экран.
 * 1. Затемнённый портрет, поверх манифест (Playfair, узкий, заглавные).
 *    Появляется через WebGL-«варп» (HeroWarp → React Bits Warp Text), HTML-текст — для SEO и фолбэк.
 * 2. При скролле экран «раскрывается» в видео-презентацию на весь экран
 *    (прогресс скролла → CSS-переменная --p, см. HeroScroll).
 */
export function Hero({ locale, isH1 }: { locale: Locale; isH1: boolean }) {
  const t = getDictionary(locale);
  const Heading = isH1 ? "h1" : "h2";

  return (
    <section
      id="home"
      data-section="home"
      aria-labelledby="home-title"
      className="section section--home hero"
    >
      <div className="hero__sticky">
        <div className="hero__photo" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/hero.jpg" alt="" width={720} height={1280} fetchPriority="high" />
        </div>
        <div className="hero__video">
          {site.showreel.src ? (
            <video
              muted
              loop
              playsInline
              preload="metadata"
              poster={site.showreel.poster || undefined}
              aria-label={t.hero.videoLabel}
            >
              <source src={site.showreel.src} type="video/mp4" />
            </video>
          ) : (
            <HeroOrb />
          )}
        </div>

        <div className="hero__text">
          <p className="hero__manifesto">
            {t.hero.lines.map((line, i) => (
              <span key={i} className="hero__line" style={{ "--i": i } as React.CSSProperties}>
                <span className="hero__line-inner">
                  {line.map((part, j) =>
                    typeof part === "string" ? (
                      part
                    ) : (
                      <span key={j} className="hero__accent">
                        {part.accent}
                      </span>
                    ),
                  )}
                </span>
                {/* пробел между строками — чтобы в HTML слова не слипались (SEO, скринридеры) */}{" "}
              </span>
            ))}
          </p>
          <HeroWarp lines={t.hero.lines} locale={locale} />
        </div>

        {/* Заголовок страницы для поиска и скринридеров, на экране не виден */}
        <Heading id="home-title" className="hero__title">
          {t.sections.home.heading}
        </Heading>
      </div>
      <HeroScroll />
    </section>
  );
}
