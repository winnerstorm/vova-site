"use client";

import { useLivePathname } from "@/lib/useLivePathname";
import { localeInfo, locales, localizePath, splitLocale, type Locale } from "@/i18n/config";

/**
 * Переключатель языка: ведёт на ту же секцию / страницу в другой версии
 * (/about/ ⇄ /ru/about/). Обычная ссылка — переход между языками
 * это полная загрузка страницы (у каждого языка свой <html lang>).
 */
export function LangSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = useLivePathname();
  const { path } = splitLocale(pathname.endsWith("/") ? pathname : `${pathname}/`);
  const target = locales.find((l) => l !== locale)!;
  const info = localeInfo[target];

  return (
    <a
      className="lang-switch"
      href={localizePath(target, path)}
      hrefLang={info.lang}
      lang={info.lang}
      aria-label={label}
    >
      {info.label}
    </a>
  );
}
