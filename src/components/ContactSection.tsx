import { site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { CopyEmail } from "./CopyEmail";

export function ContactSection({ locale }: { locale: Locale }) {
  const { lead, copy, copied, instagram, meta } = getDictionary(locale).content.contact;

  return (
    <div className="contact">
      <p className="lead">{lead}</p>
      <p className="contact__email">
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
      <div className="contact__actions">
        <CopyEmail email={site.email} label={copy} doneLabel={copied} />
        <a className="contact__link" href={site.social.instagram} rel="me noopener" target="_blank">
          {instagram}
        </a>
        <a className="contact__link" href={site.social.telegram} rel="me noopener" target="_blank">
          Telegram
        </a>
      </div>
      <p className="contact__meta">{meta}</p>
    </div>
  );
}
