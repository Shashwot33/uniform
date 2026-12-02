import { site } from '../../data/site';
import { getWhatsAppHref } from '../lib/site-links';

export default function WhatsAppButton() {
  const href = getWhatsAppHref();
  const label = site.socials.whatsapp;
  const icon = (<svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5.2 18.7 4 21l2.7-.7a9 9 0 1 0-1.5-1.6Z" />
        <path d="M9 8.5c.2-.5.5-.6.8-.6h.5l.8 1.8c.1.3.1.5-.1.7l-.6.7c.8 1.5 1.7 2.3 3.2 3.1l.7-.8c.2-.2.5-.3.8-.1l1.7.8c.3.1.4.4.3.7-.2.9-.9 1.5-1.8 1.6-2.8.2-6.8-3.1-7.5-6-.2-.6.3-1.5 1.2-1.9Z" />
      </svg>);

  if (!href) {
    return (
      <span className="whatsapp-float whatsapp-float-disabled" role="button" aria-label={label} aria-disabled="true">
        {icon}
      </span>
    );
  }

  return (
    <a
      className="whatsapp-float"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
    >
      {icon}
    </a>
  );
}
