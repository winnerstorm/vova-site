/**
 * Данные бренда, не зависящие от языка.
 * Тексты, описания и keywords на каждом языке — в src/i18n/dictionaries.ts.
 */

export const site = {
  // Боевой домен. Можно переопределить через NEXT_PUBLIC_SITE_URL при сборке.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://winnerstorm.space").replace(/\/$/, ""),

  name: "Winnerstorm", // сценический псевдоним
  fullName: "Vova", // для schema.org: Person.name (псевдоним — alternateName)

  // TODO: реальные ссылки. Пустые значения не попадают в разметку.
  email: "winnerstorm@icloud.com",
  social: {
    instagram: "https://www.instagram.com/winnerstormtheproducer/",
    youtube: "",
    telegram: "https://t.me/Winnerstorm",
    spotify: "",
    soundcloud: "",
    tiktok: "",
  } as Record<string, string>,

  // Город / регион для локального SEO (schema.org address). TODO.
  address: {
    locality: "Tbilisi",
    country: "",
  },

  themeColor: "#0c0c0b",

  // Видео-презентация на первом экране. Пока src пустой — рисуется кольцо (HeroOrb).
  // TODO: реальный шоурил (mp4 H.264, 1920×1080, без звука или со звуком — тогда добавить кнопку звука).
  showreel: {
    src: "",
    poster: "",
  } as { src: string; poster: string },
} as const;

export const sameAs = Object.values(site.social).filter(Boolean);

export const absoluteUrl = (path = "/") => new URL(path, site.url + "/").toString();
