import { site } from '../../data/site';

export function getWhatsAppHref(message: string = site.whatsappMessage): string | null {
  const number = site.whatsapp.replace(/\D/g, '');
  if (number.length < 8 || number.length > 15) return null;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function getPhoneHref(): string | null {
  const number = site.phone.replace(/[^\d+]/g, '');
  if (number.replace(/\D/g, '').length < 7) return null;
  return `tel:${number}`;
}

export function getEmailHref(): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) return null;
  return `mailto:${site.email}`;
}

export function getExternalHref(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}
