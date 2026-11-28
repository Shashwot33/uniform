import Link from 'next/link';
import { footerLinks, site } from '../../data/site';
import { getEmailHref, getPhoneHref } from '../lib/site-links';
import SocialLinks from './SocialLinks';

export default function Footer() {
  const phoneHref = getPhoneHref();
  const emailHref = getEmailHref();

  return (
    <footer className="site-footer">
      <div className="footer-grid page-grid">
        <section className="footer-brand">
          <Link className="brand-wordmark" href="/">
            {site.brand}
          </Link>
          <p>{site.description}</p>
        </section>
        <nav className="footer-column" aria-label={site.accessibility.footerNavigation}>
          <h2 className="small-label">{site.navigation.home}</h2>
          <ul>
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="footer-column">
          <h2 className="small-label">{site.navigation.contact}</h2>
          <ul>
            <li>{site.address}</li>
            <li>{phoneHref ? <a href={phoneHref}>{site.phone}</a> : site.phone}</li>
            <li>{emailHref ? <a href={emailHref}>{site.email}</a> : site.email}</li>
            <li>{site.hours}</li>
          </ul>
        </section>
        <section className="footer-column">
          <h2 className="small-label">{site.socialHeading}</h2>
          <SocialLinks />
        </section>
      </div>
      <p className="footer-watermark" aria-hidden="true">{site.brand}</p>
      <div className="footer-bottom">
        <p>© {site.year} {site.brand}</p>
      </div>
    </footer>
  );
}
