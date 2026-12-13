import type { Metadata, Viewport } from "next";
import { absoluteUrl, sameAs, site } from "@/config/site";
import { getSection, type SectionId } from "@/config/sections";
import { caseSummary, type Case } from "@/config/cases";
import {
  languageAlternates,
  localeInfo,
  locales,
  localizePath,
  type Locale,
} from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const uniq = (arr: string[]) => Array.from(new Set(arr));

/** Общая OG-картинка (генерируется при сборке: src/app/og.png/route.tsx). */
export const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${site.name} — Vocal producer`,
};

export const siteViewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/** Базовые метаданные корневого layout языка. */
export function baseMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name} — ${t.site.tagline}`,
      template: `%s | ${site.name}`,
    },
    description: t.site.description,
    keywords: t.site.keywords,
    applicationName: site.name,
    authors: [{ name: site.fullName, url: site.url }],
    creator: site.fullName,
    publisher: site.fullName,
    category: "music",
    formatDetection: { telephone: false, email: false, address: false },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1 },
    },
    openGraph: { type: "website", siteName: site.name, locale: localeInfo[locale].ogLocale },
    twitter: { card: "summary_large_image" },
    // TODO: коды подтверждения из Google Search Console / Яндекс.Вебмастера
    // verification: { google: "", yandex: "" },
  };
}

type PageSeo = {
  locale: Locale;
  title: string;
  description: string;
  /** Путь без языкового префикса, например "/work/" */
  path: string;
  keywords?: string[];
  /** Заголовок без суффикса « | Winnerstorm» (для главной) */
  absoluteTitle?: boolean;
  ogType?: "website" | "profile" | "article";
};

/** Метаданные страницы: title, description, keywords, canonical + hreflang, OG, Twitter. */
export function pageMetadata({
  locale,
  title,
  description,
  path,
  keywords = [],
  absoluteTitle = false,
  ogType = "website",
}: PageSeo): Metadata {
  const t = getDictionary(locale);
  const url = localizePath(locale, path);
  const fullTitle = absoluteTitle ? title : `${title} | ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: uniq([...keywords, ...t.site.keywords]),
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: ogType,
      url,
      siteName: site.name,
      locale: localeInfo[locale].ogLocale,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeInfo[l].ogLocale),
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
  };
}

export function sectionMetadata(locale: Locale, id: SectionId): Metadata {
  const s = getSection(id);
  const t = getDictionary(locale).sections[id];
  return pageMetadata({
    locale,
    title: t.title,
    description: t.description,
    path: s.path,
    keywords: t.keywords,
    absoluteTitle: id === "home",
    ogType: id === "about" ? "profile" : "website",
  });
}

export function caseMetadata(locale: Locale, c: Case): Metadata {
  return pageMetadata({
    locale,
    title: `${c.artist} — ${c.title}`,
    description: caseSummary(c, locale),
    path: `/work/${c.slug}/`,
    keywords: [c.artist, c.title, ...c.roles[locale]],
    ogType: "article",
  });
}

/* ---------- JSON-LD (schema.org) ---------- */

const personId = absoluteUrl("/#person");
const websiteId = absoluteUrl("/#website");

/** Граф для всего сайта: WebSite + Person + ProfessionalService. */
export function siteJsonLd(locale: Locale) {
  const t = getDictionary(locale);
  const lang = localeInfo[locale].lang;
  const address =
    site.address.locality || site.address.country
      ? {
          "@type": "PostalAddress",
          addressLocality: site.address.locality || undefined,
          addressCountry: site.address.country || undefined,
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: absoluteUrl("/"),
        name: site.name,
        description: t.site.description,
        inLanguage: locales.map((l) => localeInfo[l].lang),
        publisher: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: site.fullName,
        alternateName: site.name,
        jobTitle: t.site.jobTitle,
        description: t.site.description,
        url: absoluteUrl(localizePath(locale, "/")),
        email: site.email ? `mailto:${site.email}` : undefined,
        sameAs: sameAs.length ? sameAs : undefined,
        address,
        knowsAbout: ["Vocal production", "Vocal recording", "Mixing and mastering", "Music for picture"],
      },
      {
        "@type": "ProfessionalService",
        "@id": absoluteUrl("/#service"),
        name: `${site.name} — ${t.site.tagline}`,
        url: absoluteUrl(localizePath(locale, "/")),
        founder: { "@id": personId },
        address,
        availableLanguage: locales.map((l) => localeInfo[l].name),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          itemListElement: t.site.services.map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name, inLanguage: lang },
          })),
        },
      },
    ],
  };
}

/** Хлебные крошки. Пути уже локализованы. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

/** Кейс как творческая работа (+ видео, если есть). */
export function caseJsonLd(locale: Locale, c: Case) {
  const summary = caseSummary(c, locale);
  const video =
    c.video?.type === "youtube"
      ? {
          "@type": "VideoObject",
          name: `${c.artist} — ${c.title}`,
          description: summary,
          embedUrl: `https://www.youtube.com/embed/${c.video.id}`,
          thumbnailUrl: `https://i.ytimg.com/vi/${c.video.id}/hqdefault.jpg`,
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${c.artist} — ${c.title}`,
    description: summary,
    inLanguage: localeInfo[locale].lang,
    url: absoluteUrl(localizePath(locale, `/work/${c.slug}/`)),
    dateCreated: c.year ? String(c.year) : undefined,
    creator: { "@id": personId },
    video,
  };
}
