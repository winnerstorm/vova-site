/**
 * Структура одностраничника: все секции живут на одной длинной странице,
 * но у каждой есть свой URL. Тексты и SEO секций — в src/i18n/dictionaries.ts.
 *
 * Пути без языкового префикса и с завершающим слешем (trailingSlash: true);
 * русская версия получает префикс /ru автоматически.
 */

export type SectionId = "home" | "work" | "video" | "about" | "contact";

export type Section = {
  id: SectionId;
  path: string;
  /** Приоритет в sitemap.xml */
  priority: number;
};

export const sections: Section[] = [
  { id: "home", path: "/", priority: 1 },
  { id: "work", path: "/work/", priority: 0.9 },
  { id: "video", path: "/video/", priority: 0.8 },
  { id: "about", path: "/about/", priority: 0.7 },
  { id: "contact", path: "/contact/", priority: 0.8 },
];

export const getSection = (id: SectionId) => sections.find((s) => s.id === id)!;
