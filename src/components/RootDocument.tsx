import type { ReactNode } from "react";
import { localeInfo, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { siteJsonLd } from "@/lib/seo";
import { fontVars } from "@/lib/fonts";
import { JsonLd } from "./JsonLd";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import "@/app/globals.css";

/** <html> + общая оболочка. Используется корневыми layout каждого языка. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getDictionary(locale);
  return (
    <html lang={localeInfo[locale].lang} className={fontVars}>
      <body>
        <JsonLd data={siteJsonLd(locale)} />
        <a className="skip-link" href="#content">
          {t.ui.skipLink}
        </a>
        <SiteHeader locale={locale} />
        <div id="content">{children}</div>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
