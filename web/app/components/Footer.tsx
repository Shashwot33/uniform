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
        <a href="#top" className="footer-top" aria-label="Back to top" data-magnetic>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 20 17 7m-1 2c-3-3 2-7 4-5s-2 7-5 4M4 20c0-5 2-7 6-7" /></svg>
        </a>
      </div>
    </footer>
  );
}
