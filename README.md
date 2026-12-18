# Winnerstorm — вокальный продюсер

Одностраничник на Next.js (App Router) со **статическим экспортом**: все роуты пребилдятся в HTML при `next build`, SSR и сервер не нужны.

```bash
npm run dev     # разработка, http://localhost:3000
npm run build   # статическая сборка → out/
```

`out/` — готовый сайт для любого статического хостинга (nginx, S3, Dokploy static).

## React Bits

Компоненты [React Bits](https://reactbits.dev) ставятся как исходный код (через shadcn CLI, реестр `@react-bits` прописан в `components.json`) в `src/components/bits/`. Берём вариант **TS-CSS** (TypeScript + обычный CSS, у нас нет Tailwind):

```bash
npm run bits -- @react-bits/SplitText-TS-CSS            # установить
npm run bits -- @react-bits/SplitText-TS-CSS --dry-run  # посмотреть, что изменится
```

Название компонента — как на сайте, без пробелов (`Noise`, `ScrollReveal`, `Silk` …) + `-TS-CSS`. Зависимости (gsap, three и т.п.) CLI ставит сам. После установки код наш — правим как угодно (свои правки помечаем комментарием `vova:`). Папка `bits/` исключена из ESLint как сторонний код.

## Как устроено

- **Одностраничник с роутами.** Все секции на одной странице, но у каждой свой URL (`/work/`, `/video/`, `/about/`, `/contact/`) со своими title / description / keywords / canonical и своим `<h1>`. Заход на роут прокручивает к секции, при скролле меняются URL и title (`src/components/ScrollSync.tsx`), меню скроллит без перезагрузки (`NavLink.tsx`).
- **Кейсы**: `/work/<slug>/`, данные в `src/config/cases.ts`.
- **Два языка.** Английский — в корне (`/`, `/work/` …), русский — под `/ru/` (`/ru/`, `/ru/work/` …). У каждого языка свой корневой layout (`src/app/(en)`, `src/app/(ru)/ru`) и свой `<html lang>`; страницы связаны через `hreflang` (в `<head>` и в `sitemap.xml`). Переключатель RU/EN ведёт на ту же секцию в другой версии.
- **404**: `src/app/global-not-found.tsx` → `out/404.html`. На хостинге укажите его как страницу ошибки (nginx: `error_page 404 /404.html;`).

## Где что править

| Что | Файл |
| --- | --- |
| Домен, имя, соцсети, email, город | `src/config/site.ts` |
| **Все тексты и SEO на RU/EN**: описание сайта, keywords, заголовки, title/description каждой секции, UI-строки | `src/i18n/dictionaries.ts` |
| Список языков, какой основной, префиксы URL | `src/i18n/config.ts` |
| Секции: URL и приоритет в sitemap | `src/config/sections.ts` |
| Кейсы (тексты как `{ ru, en }`) | `src/config/cases.ts` |
| Карусель работ: порядок, обложки (`public/covers/`, квадрат) и клипы (`public/audio/`) | `src/config/cases.ts`; движок и шейдеры — `src/components/work-carousel/` |
| Разметка страниц (файлы роутов — тонкие обёртки над ней) | `src/lib/pages.tsx` |
| Первый экран: манифест (текст — `hero.lines` в словаре) → видео при скролле | `src/components/Hero.tsx`, `HeroScroll.tsx`, стили `.hero*` в `globals.css` |
| WebGL-появление манифеста (React Bits Warp Text, настройки из демо) | `src/components/HeroWarp.tsx` (настройки эффекта), `src/components/bits/WarpText.tsx` (правки помечены `vova:`) |
| Видео-презентация (пока `src` пустой — вместо неё кольцо на WebGL, `HeroOrb.tsx`) | `site.showreel` в `src/config/site.ts`, файлы в `public/video/` |
| Шрифты: сайт — системный San Francisco (`--font-sans` в `globals.css`), манифест первого экрана — Playfair | `src/app/globals.css`, `src/lib/fonts.ts` |
| Meta / Open Graph / JSON-LD (schema.org) | `src/lib/seo.ts` |
| OG-картинка (генерится при сборке) | `src/app/og.png/route.tsx` |
| sitemap / robots / manifest | `src/app/sitemap.ts`, `robots.ts`, `manifest.ts` |

Домен можно задать при сборке: `NEXT_PUBLIC_SITE_URL=https://example.com npm run build`.
