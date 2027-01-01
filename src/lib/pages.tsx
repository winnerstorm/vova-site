/**
 * Фабрики страниц. Файлы роутов в app/(ru) и app/(en) — тонкие обёртки
 * над этими функциями, вся логика и разметка — здесь.
 */
import { notFound } from "next/navigation";
import { getSection, type SectionId } from "@/config/sections";
import { cases, getCase, videoPoster } from "@/config/cases";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { breadcrumbJsonLd, caseJsonLd, caseMetadata, sectionMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { VideoCard } from "@/components/VideoCard";
import { CasePlayer } from "@/components/CasePlayer";
import { OnePage } from "@/components/OnePage";

type SlugParams = { params: Promise<{ slug: string }> };

/** Роут секции одностраничника: /work/, /ru/work/ … */
export function sectionPage(locale: Locale, id: SectionId) {
  const t = getDictionary(locale);
  const section = getSection(id);

  function Page() {
    return (
      <>
        {id !== "home" && (
          <JsonLd
            data={breadcrumbJsonLd([
              { name: t.ui.breadcrumbHome, path: localizePath(locale, "/") },
              { name: t.sections[id].title, path: localizePath(locale, section.path) },
            ])}
          />
        )}
        <OnePage locale={locale} active={id} />
      </>
    );
  }

  return { metadata: sectionMetadata(locale, id), Page };
}

/** Страница кейса: /work/<slug>/, /ru/work/<slug>/ */
export function casePage(locale: Locale) {
  const t = getDictionary(locale);

  const generateStaticParams = () => cases.map((c) => ({ slug: c.slug }));

  async function generateMetadata({ params }: SlugParams) {
    const c = getCase((await params).slug);
    return c ? caseMetadata(locale, c) : {};
  }

  async function Page({ params }: SlugParams) {
    const c = getCase((await params).slug);
    if (!c) notFound();
    const path = localizePath(locale, `/work/${c.slug}/`);

    return (
      <main className="case">
        <JsonLd data={caseJsonLd(locale, c)} />
        <JsonLd
          data={breadcrumbJsonLd([
            { name: t.ui.breadcrumbHome, path: localizePath(locale, "/") },
            { name: t.ui.breadcrumbWork, path: localizePath(locale, "/work/") },
            { name: `${c.artist} — ${c.title}`, path },
          ])}
        />
        <article>
          <header>
            <p className="case__meta">
              {c.artist}
              {c.year ? ` · ${c.year}` : ""}
            </p>
            <h1 className="case__title">{c.title}</h1>
            <p className="case__meta">{c.roles[locale].join(" · ")}</p>
          </header>
          {c.video?.type === "youtube" && (
            <div className="case__video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${c.video.id}`}
                title={`${c.artist} — ${c.title}`}
                loading="lazy"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          )}
          {c.video?.type === "file" && (
            <div className="case__video">
              <VideoCard
                video={c.video}
                name={`${c.artist} — ${c.title}`}
                poster={videoPoster(c)}
                focus={c.posterFocus}
                label={t.ui.watchVideo}
              />
            </div>
          )}
          {(c.audio || c.audioSoon) && (
            <CasePlayer src={c.audio} name={`${c.artist} — ${c.title}`} labels={t.ui} />
          )}
          {/* TODO: история кейса, кредиты */}
        </article>
      </main>
    );
  }

  return { generateStaticParams, generateMetadata, Page };
}
