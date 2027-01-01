/**
 * Кейсы. Каждый кейс получает страницы /work/<slug>/ и /ru/work/<slug>/ (пребилдятся).
 * Языкозависимые поля задаются как { ru, en }. Годы не указываем, пока не известны.
 * `audio` — путь от public/; `audioSoon` — показать «Audio coming soon» вместо плеера.
 * Порядок в массиве — порядок в карусели.
 * `video` — ролик (YouTube или файл из public/): такой кейс показывается в секции «Видео», а не в карусели.
 * Превью ролика — public/video/<slug>.jpg (16:9).
 */
import type { Localized } from "@/i18n/config";

export type CaseVideo =
  | { type: "youtube"; id: string }
  | {
      type: "file";
      src: string;
      /** Убрать из плеера кнопку скачивания и меню правой кнопки */ noDownload?: boolean;
    };

export type Case = {
  slug: string;
  /** Группа в списке работ */
  group: "artists" | "picture";
  title: string;
  artist: string;
  year?: number;
  roles: Localized<string[]>;
  /** Описание для meta; без него собирается из артиста, названия и ролей */
  summary?: Localized<string>;
  video?: CaseVideo;
  /** Что в превью ролика не обрезать (object-position); без него — центр */
  posterFocus?: string;
  /** Квадратная обложка для карусели (путь от public/); без неё — сгенерированный свет */
  cover?: string;
  audio?: string;
  audioSoon?: boolean;
  /** Не показывать в карусели (страница кейса остаётся) */
  unlisted?: boolean;
};

export const cases: Case[] = [
  {
    // Клип этой песни — отдельный кейс maraa-gave-it-my-all
    slug: "maraa-gave-it-my-all-song",
    group: "artists",
    artist: "maraa",
    title: "Gave It My All",
    roles: {
      en: ["Production", "Vocal production", "Mixing", "Mastering"],
      ru: ["Продакшн", "Вокальный продакшн", "Сведение", "Мастеринг"],
    },
    audio: "/audio/maraa-gave-it-my-all.mp3",
    cover: "/covers/maraa-gave-it-my-all.jpg",
  },
  {
    // Клип этой песни — отдельный кейс everthe8-run
    slug: "everthe8-run-song",
    group: "artists",
    artist: "Everthe8",
    title: "RUN",
    roles: {
      en: ["Co-writer", "Piano, synths"],
      ru: ["Соавтор музыки", "Пиано, синтезаторы"],
    },
    audio: "/audio/everthe8-run.mp3",
    cover: "/covers/everthe8-run.jpg",
  },
  {
    slug: "maraa-jc",
    group: "artists",
    artist: "maraa",
    title: "J.C",
    roles: {
      en: ["Production", "Mixing", "Mastering"],
      ru: ["Продакшн", "Сведение", "Мастеринг"],
    },
    audio: "/audio/maraa-jc-harder.mp3",
    cover: "/covers/maraa-jc.jpg",
  },
  {
    slug: "hyde-kawin-cage-of-my-mind",
    group: "artists",
    artist: "Hyde Kawin",
    title: "Cage of My Mind",
    roles: {
      en: ["Production", "Vocal production", "Mixing", "Mastering"],
      ru: ["Продакшн", "Вокальный продакшн", "Сведение", "Мастеринг"],
    },
    audio: "/audio/hyde-kawin-cage-of-my-mind.mp3",
    cover: "/covers/hyde-kawin-cage-of-my-mind.jpg",
  },
  {
    slug: "hyde-kawin-cage-of-my-mind-mood",
    group: "artists",
    artist: "Hyde Kawin",
    title: "Cage of My Mind (Mood video)",
    roles: {
      en: ["Production", "Vocal production", "Mixing", "Mastering"],
      ru: ["Продакшн", "Вокальный продакшн", "Сведение", "Мастеринг"],
    },
    video: { type: "file", src: "/video/hyde-kawin-cage-of-my-mind-mood.mp4" },
    posterFocus: "52% 8%",
  },
  {
    slug: "katya-panterrra-ya-ne-ta",
    group: "artists",
    artist: "Катя Panterrra",
    title: "Я не та",
    roles: { en: ["Production"], ru: ["Продакшн"] },
    audio: "/audio/katya-panterrra-ya-ne-ta.mp3",
    cover: "/covers/katya-panterrra-ya-ne-ta.jpg",
  },
  {
    slug: "katya-panterrra-russkaya-pechal",
    group: "artists",
    artist: "Катя Panterrra",
    title: "Русская печаль (Live)",
    roles: {
      en: ["Music", "Vocal arrangement", "Acoustic guitar", "Mixing", "Backing vocals"],
      ru: ["Музыка", "Вокальная аранжировка", "Акустическая гитара", "Сведение", "Бэк-вокал"],
    },
    video: { type: "youtube", id: "-qf8_S0GaBs" },
    posterFocus: "67% 0%",
    cover: "/covers/katya-panterrra-russkaya-pechal.jpg",
  },
  {
    slug: "maraa-hypno",
    group: "artists",
    artist: "maraa",
    title: "Hypno",
    roles: { en: ["Production"], ru: ["Продакшн"] },
    audio: "/audio/maraa-hypno-chorus.mp3",
    cover: "/covers/maraa-hypno.jpg",
  },
  {
    slug: "indie-game-pitch-trailer-score",
    group: "picture",
    artist: "Indie game",
    title: "Pitch Trailer Score",
    roles: {
      en: ["Original score", "Mixing"],
      ru: ["Оригинальная музыка", "Сведение"],
    },
    video: { type: "file", src: "/video/indie-game-pitch-trailer-score.mp4" },
  },
  {
    slug: "katya-panterrra-fonari",
    group: "artists",
    artist: "Катя Panterrra",
    title: "Фонари",
    roles: { en: ["Production"], ru: ["Продакшн"] },
    audio: "/audio/katya-panterrra-fonari.mp3",
    cover: "/covers/katya-panterrra-fonari.jpg",
  },
  {
    slug: "maraa-tight",
    group: "artists",
    artist: "maraa",
    title: "Tight",
    roles: { en: ["Production"], ru: ["Продакшн"] },
    audio: "/audio/maraa-tight-chorus.mp3",
    cover: "/covers/maraa-tight.jpg",
  },
  {
    slug: "katya-panterrra-tam-daleko",
    group: "artists",
    artist: "Катя Panterrra",
    title: "Там далеко (Live)",
    roles: {
      en: ["Music", "Vocal arrangement", "Mixing", "Backing vocals"],
      ru: ["Музыка", "Вокальная аранжировка", "Сведение", "Бэк-вокал"],
    },
    video: { type: "youtube", id: "dnRFk5Kgzxg" },
    posterFocus: "30% 4%",
    cover: "/covers/katya-panterrra-tam-daleko.jpg",
  },
  {
    slug: "maraa-gave-it-my-all",
    group: "artists",
    artist: "maraa",
    title: "Gave It My All",
    roles: {
      en: ["Production", "Vocal production", "Mixing", "Mastering"],
      ru: ["Продакшн", "Вокальный продакшн", "Сведение", "Мастеринг"],
    },
    video: { type: "file", src: "/video/maraa-gave-it-my-all.mp4" },
    posterFocus: "50% 28%",
  },
  {
    slug: "maraa-again",
    group: "artists",
    artist: "maraa",
    title: "Again",
    roles: { en: ["Piano"], ru: ["Фортепиано"] },
    video: { type: "file", src: "/video/maraa-again.mp4" },
    cover: "/covers/maraa-again.jpg",
  },
  {
    slug: "everthe8-run",
    group: "artists",
    artist: "Everthe8",
    title: "RUN",
    roles: {
      en: ["Co-writer", "Piano, synths"],
      ru: ["Соавтор музыки", "Пиано, синтезаторы"],
    },
    video: { type: "youtube", id: "CgoVJg9vD8w" },
    posterFocus: "50% 15%",
  },
  {
    slug: "vaarka-unreleased-live",
    group: "artists",
    artist: "vaarka",
    title: "Unreleased (Live)",
    roles: {
      en: ["Recording", "Mixing", "Guitar"],
      ru: ["Запись", "Сведение", "Гитара"],
    },
    cover: "/covers/vaarka-unreleased-live.jpg",
    video: { type: "file", src: "/video/vaarka-unreleased-live.mp4" },
    posterFocus: "13% 16%",
  },
  {
    slug: "observation",
    group: "picture",
    artist: "Animated short",
    title: "Observation",
    roles: { en: ["Original score"], ru: ["Оригинальная музыка"] },
    // Сцена с луной 0:07–1:13, без кнопки скачивания
    video: { type: "file", src: "/video/observation.mp4", noDownload: true },
  },
];

type VideoCase = Case & { video: CaseVideo };
const isVideoCase = (c: Case): c is VideoCase => Boolean(c.video);

/** Превью ролика (16:9) */
export const videoPoster = (c: Case) => `/video/${c.slug}.jpg`;

/** Кейсы с роликом — секция «Видео»; остальные — карусель. */
export const videoCases = cases.filter(isVideoCase);

/** Категории раздела «Видео»; порядок внутри — как здесь. */
export const videoGroups = (
  [
    {
      key: "music",
      // На компьютере — крупно, на всю правую половину
      lead: "everthe8-run",
      slugs: [
        "maraa-gave-it-my-all",
        "everthe8-run",
        "katya-panterrra-russkaya-pechal",
        "vaarka-unreleased-live",
        "katya-panterrra-tam-daleko",
        "hyde-kawin-cage-of-my-mind-mood",
        "maraa-again",
      ],
    },
    {
      key: "picture",
      lead: undefined,
      slugs: ["indie-game-pitch-trailer-score", "observation"],
    },
  ] as const
).map((g) => ({
  key: g.key,
  lead: g.lead,
  cases: g.slugs.flatMap((slug) => videoCases.filter((c) => c.slug === slug)),
}));
export const carouselCases = cases.filter((c) => !isVideoCase(c) && !c.unlisted);

export const getCase = (slug: string) => cases.find((c) => c.slug === slug);

/** «Артист — Название. Роль · Роль» — описание кейса для meta и schema.org. */
export const caseSummary = (c: Case, locale: keyof Localized<unknown>) =>
  c.summary?.[locale] ?? `${c.artist} — ${c.title}. ${c.roles[locale].join(" · ")}`;
