import type { SectionId } from "@/config/sections";
import type { Locale, Localized } from "./config";

type SectionText = {
  /** Подпись в навигации */
  label: string;
  /** Заголовок секции (на её собственном роуте становится <h1>) */
  heading: string;
  /** <title> роута, без суффикса бренда */
  title: string;
  description: string;
  /** Добавляются к site.keywords */
  keywords: string[];
};

/** Строка манифеста: обычный текст (контур) и акцентные слова (заливка). */
export type HeroLine = (string | { accent: string })[];

export type Dictionary = {
  hero: {
    /** Манифест первого экрана, построчно */
    lines: HeroLine[];
    videoLabel: string;
  };
  site: {
    tagline: string;
    jobTitle: string;
    description: string;
    /** Базовые keywords для всех страниц этого языка */
    keywords: string[];
    /** Названия услуг для schema.org */
    services: string[];
  };
  sections: Record<SectionId, SectionText>;
  /** Тексты содержимого секций */
  content: {
    work: { lead: string; groups: { artists: string; picture: string } };
    about: { paragraphs: string[]; facts: { big: string; text: string }[] };
    contact: {
      lead: string;
      copy: string;
      copied: string;
      instagram: string;
      meta: string;
    };
  };
  ui: {
    skipLink: string;
    mainNav: string;
    toHome: string;
    switchLanguage: string;
    breadcrumbHome: string;
    breadcrumbWork: string;
    play: string;
    pause: string;
    audioSoon: string;
    seek: string;
    watchVideo: string;
    videoGroups: { live: string; clips: string; picture: string };
    previousVideo: string;
    nextVideo: string;
    videoReel: string;
    previous: string;
    next: string;
    carousel: string;
  };
};

const ru: Dictionary = {
  hero: {
    // RU-строка манифеста в плане не была дана — перевод EN-строки (проверить с Вовой)
    lines: [
      ["Вы ", { accent: "поёте" }, "."],
      ["Я делаю так, чтобы"],
      ["это звучало как ", { accent: "запись" }, "."],
    ],
    videoLabel: "Видео-презентация Winnerstorm",
  },
  site: {
    tagline: "Вокальный продюсер · Сведение · Музыка к картинке",
    jobTitle: "Вокальный продюсер",
    description:
      "Вокальный продакшн для артистов: запись, тюнинг и правка, дизайн вокала, сведение и мастеринг. Посмотрите работы и узнайте цену.",
    keywords: [
      "вокальный продюсер",
      "вокальный продакшн",
      "запись вокала",
      "тюнинг вокала",
      "правка вокала",
      "дизайн вокала",
      "сведение и мастеринг",
      "музыка к картинке",
      "музыка для игр",
      "музыка для кино",
      "Тбилиси",
    ],
    services: [
      "Запись вокала",
      "Правка и тюнинг вокала",
      "Дизайн вокала",
      "Сведение и мастеринг",
      "Продакшн по демо",
      "Сессионные фортепиано и гитара",
      "Оригинальная музыка для кино и игр",
    ],
  },
  sections: {
    home: {
      label: "Intro",
      heading:
        "Winnerstorm — вокальный продюсер: запись, тюнинг, дизайн вокала",
      title: "Winnerstorm — вокальный продюсер: запись, тюнинг, дизайн вокала",
      description:
        "Вокальный продакшн для артистов: запись, тюнинг и правка, дизайн вокала, сведение и мастеринг. Посмотрите работы и узнайте цену.",
      keywords: [],
    },
    work: {
      label: "Кейсы",
      heading: "Кейсы",
      title: "Кейсы и работы",
      description:
        "Записи и live-сессии, которые я записывал, продюсировал, сводил и где играл сам, и музыка к картинке. У каждого проекта своя страница — её можно отправить ссылкой.",
      keywords: ["портфолио вокального продюсера", "кейсы", "live-сессии"],
    },
    video: {
      label: "Видео",
      heading: "Видео",
      title: "Видео",
      description:
        "Видео из студии: процесс создания треков, разборы продакшна, вокальные сессии.",
      keywords: ["студия звукозаписи видео", "разбор продакшна", "making of"],
    },
    about: {
      label: "Обо мне",
      heading: "Обо мне",
      title: "Обо мне",
      description:
        "Я Вова, работаю как Winnerstorm. 18 лет в музыке, фортепиано и гитары. Лучше всего у меня получается вокал: записываю певцов, правлю и собираю дизайн голоса и помогаю им раскрыться в студии.",
      keywords: ["вокальный продюсер биография", "музыкант", "Тбилиси"],
    },
    contact: {
      label: "Контакты",
      heading: "Контакты",
      title: "Контакты",
      description:
        "Расскажите о песне: демо или референсы, дедлайн, бюджет, если он есть.",
      keywords: [
        "связаться с вокальным продюсером",
        "заказать вокальный продакшн",
      ],
    },
  },
  content: {
    work: {
      lead: "Вокал — моя специализация. Продакшн, сведение и мастеринг — под ключ.",
      groups: { artists: "Для артистов", picture: "К картинке" },
    },
    about: {
      paragraphs: [
        "Я Вова, работаю как Winnerstorm. 18 лет в музыке, фортепиано и гитары. Лучше всего у меня получается вокал: записываю певцов, правлю и собираю дизайн голоса и помогаю им раскрыться в студии.",
        "Абсолютный слух позволяет слышать каждую деталь дубля, а как музыкант я понимаю, что нужно артисту на сессии. Работаю в Тбилиси и удалённо с артистами из любой страны.",
      ],
      facts: [
        { big: "18", text: "лет в музыке" },
        { big: "Абсолютный слух", text: "каждая деталь дубля" },
        { big: "Фортепиано · Гитары", text: "играю на записях сам" },
        { big: "UTC+4", text: "Тбилиси, работаю удалённо" },
      ],
    },
    contact: {
      lead: "Расскажите о песне: демо или референсы, дедлайн, бюджет, если он есть.",
      copy: "Скопировать почту",
      copied: "Почта скопирована",
      instagram: "Instagram",
      meta: "Отвечаю в течение суток. Тбилиси · UTC+4 · Удалённо",
    },
  },
  ui: {
    skipLink: "К содержимому",
    mainNav: "Основная навигация",
    toHome: "На главную",
    switchLanguage: "Switch to English",
    breadcrumbHome: "Главная",
    breadcrumbWork: "Кейсы",
    play: "Слушать",
    pause: "Пауза",
    audioSoon: "Аудио скоро появится",
    seek: "Перемотка",
    watchVideo: "Смотреть видео",
    videoGroups: {
      live: "Живые выступления",
      clips: "Клипы",
      picture: "Музыка к картинке",
    },
    previousVideo: "Предыдущее видео",
    nextVideo: "Следующее видео",
    videoReel: "Лента видео, листать стрелками",
    previous: "Предыдущая работа",
    next: "Следующая работа",
    carousel: "Карусель работ, листать стрелками",
  },
};

const en: Dictionary = {
  hero: {
    lines: [
      ["You ", { accent: "sing" }, "."],
      ["I make it sound"],
      ["like a ", { accent: "record" }, "."],
    ],
    videoLabel: "Winnerstorm — video presentation",
  },
  site: {
    tagline: "Vocal producer · Mixing · Music for picture",
    jobTitle: "Vocal producer",
    description:
      "Vocal production for artists: recording sessions, editing and tuning, vocal design, mixing and mastering. Watch the work and get a quote.",
    keywords: [
      "vocal producer",
      "vocal production",
      "vocal recording",
      "vocal editing",
      "vocal tuning",
      "vocal design",
      "mixing and mastering",
      "music for picture",
      "game music composer",
      "film music",
      "Tbilisi",
    ],
    services: [
      "Vocal recording session",
      "Vocal editing and tuning",
      "Vocal design",
      "Mixing and mastering",
      "Production from a demo",
      "Session piano or guitar",
      "Original music for film and games",
    ],
  },
  sections: {
    home: {
      label: "Intro",
      heading: "Winnerstorm — vocal producer: recording, editing, vocal design",
      title: "Winnerstorm — Vocal Producer: Recording, Editing, Vocal Design",
      description:
        "Vocal production for artists: recording sessions, editing and tuning, vocal design, mixing and mastering. Watch the work and get a quote.",
      keywords: [],
    },
    work: {
      label: "Work",
      heading: "Work",
      title: "Selected Work",
      description:
        "Records and live sessions I recorded, produced, mixed and played on, and music written to picture. Every project has its own page you can share.",
      keywords: ["vocal producer portfolio", "case studies", "live sessions"],
    },
    video: {
      label: "Video",
      heading: "Video",
      title: "Video",
      description:
        "Studio videos: how tracks are made, production breakdowns, vocal sessions.",
      keywords: ["studio session", "production breakdown", "making of"],
    },
    about: {
      label: "About",
      heading: "About",
      title: "About",
      description:
        "I'm Vova, working as Winnerstorm. 18 years in music, piano and guitars. What I do best is vocals: I record singers, edit and design their voice, and help them open up in the booth.",
      keywords: ["vocal producer bio", "musician", "Tbilisi"],
    },
    contact: {
      label: "Contact",
      heading: "Contact",
      title: "Contact",
      description:
        "Tell me about your song: a demo or references, deadline, budget if you have one.",
      keywords: ["contact vocal producer", "book a vocal producer"],
    },
  },
  content: {
    work: {
      lead: "Vocals are my specialty. Production, mixing and mastering, start to finish.",
      groups: { artists: "For artists", picture: "For picture" },
    },
    about: {
      paragraphs: [
        "I'm Vova, working as Winnerstorm. 18 years in music, piano and guitars. What I do best is vocals: I record singers, edit and design their voice, and help them open up in the booth.",
        "Absolute pitch means I hear every detail of a take, and as a player myself I know what a singer needs from the session. I work in Tbilisi and remotely with artists anywhere.",
      ],
      facts: [
        { big: "18", text: "years in music" },
        { big: "Absolute pitch", text: "every detail of the take" },
        { big: "Piano · Guitars", text: "played on the records" },
        { big: "UTC+4", text: "Tbilisi, remote worldwide" },
      ],
    },
    contact: {
      lead: "Tell me about your song: a demo or references, deadline, budget if you have one.",
      copy: "Copy email",
      copied: "Email copied",
      instagram: "Instagram",
      meta: "I reply within 24 hours. Tbilisi · UTC+4 · Remote",
    },
  },
  ui: {
    skipLink: "Skip to content",
    mainNav: "Main navigation",
    toHome: "Home",
    switchLanguage: "Перейти на русский",
    breadcrumbHome: "Home",
    breadcrumbWork: "Work",
    play: "Play",
    pause: "Pause",
    audioSoon: "Audio coming soon",
    seek: "Seek",
    watchVideo: "Watch video",
    videoGroups: {
      live: "Live",
      clips: "Music videos",
      picture: "Score for picture",
    },
    previousVideo: "Previous video",
    nextVideo: "Next video",
    videoReel: "Video reel, use arrow keys",
    previous: "Previous work",
    next: "Next work",
    carousel: "Work carousel, use arrow keys",
  },
};

const dictionaries: Localized<Dictionary> = { ru, en };

export const getDictionary = (locale: Locale) => dictionaries[locale];
