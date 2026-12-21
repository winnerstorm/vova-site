import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function AboutSection({ locale }: { locale: Locale }) {
  const { paragraphs } = getDictionary(locale).content.about;

  return (
    <div className="about">
      <div className="about__text">
        {paragraphs.map((p) => (
          <p key={p} className="lead">
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}
