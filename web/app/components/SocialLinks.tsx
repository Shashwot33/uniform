import { site } from '../../data/site';
import { getExternalHref, getWhatsAppHref } from '../lib/site-links';

type SocialName = 'whatsapp' | 'facebook' | 'instagram';

const socialItems: { key: SocialName; label: string }[] = [
  { key: 'whatsapp', label: site.socials.whatsapp },
  { key: 'facebook', label: site.socials.facebook },
  { key: 'instagram', label: site.socials.instagram },
];

function SocialIcon({ name }: { name: SocialName }) {
  if (name === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5.2 18.7 4 21l2.7-.7a9 9 0 1 0-1.5-1.6Z" />
        <path d="M9 8.5c.2-.5.5-.6.8-.6h.5l.8 1.8c.1.3.1.5-.1.7l-.6.7c.8 1.5 1.7 2.3 3.2 3.1l.7-.8c.2-.2.5-.3.8-.1l1.7.8c.3.1.4.4.3.7-.2.9-.9 1.5-1.8 1.6-2.8.2-6.8-3.1-7.5-6-.2-.6.3-1.5 1.2-1.9Z" />
      </svg>
    );
  }

  if (name === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.4 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H8.2V13H11v8h3.4Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.2 3h9.6A4.2 4.2 0 0 1 21 7.2v9.6a4.2 4.2 0 0 1-4.2 4.2H7.2A4.2 4.2 0 0 1 3 16.8V7.2A4.2 4.2 0 0 1 7.2 3Z" />
      <path d="M12 8.1a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8Z" />
      <path d="M17.5 6.7h.1" />
    </svg>
  );
}

function hrefFor(name: SocialName): string | null {
  if (name === 'whatsapp') return getWhatsAppHref();
  return getExternalHref(site[name]);
}

export default function SocialLinks({ className = '' }: { className?: string }) {
  return (
    <ul className={`social-links ${className}`}>
      {socialItems.map(({ key, label }) => {
        const href = hrefFor(key);
        const content = (
          <>
            <SocialIcon name={key} />
            <span>{label}</span>
          </>
        );

        return (
          <li key={key}>
            {href ? (
              <a href={href} target="_blank" rel="noreferrer">
                {content}
              </a>
            ) : (
              <span className="social-link-unavailable" aria-disabled="true">
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
