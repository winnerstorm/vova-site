// Общая 404 для всего сайта (у RU и EN разные корневые layout,
// поэтому обычный not-found.tsx тут не подходит). Попадает в out/404.html.
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — Winnerstorm",
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        {/* До декабря 2026 английская версия жила под /en/ — уводим старые ссылки в корень */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(/^\\/en(\\/|$)/.test(location.pathname))location.replace((location.pathname.slice(3)||"/")+location.search+location.hash)`,
          }}
        />
        <main className="not-found">
          <h1>404</h1>
          <p>Page not found · Страница не найдена</p>
          <p className="not-found__links">
            <Link href="/">Home</Link>
            <Link href="/ru/" hrefLang="ru" lang="ru">
              На главную
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
