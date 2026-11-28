import { contactContent } from '../../data/contact';
import { site } from '../../data/site';
import EnquiryForm from '../components/EnquiryForm';
import Placeholder from '../components/Placeholder';
import SocialLinks from '../components/SocialLinks';
import RevealHeading from '../components/RevealHeading';
import {
  getEmailHref,
  getExternalHref,
  getPhoneHref,
  getWhatsAppHref,
} from '../lib/site-links';

export default function ContactPage() {
  const phoneHref = getPhoneHref();
  const emailHref = getEmailHref();
  const whatsappHref = getWhatsAppHref();
  const mapUrl = getExternalHref(site.mapEmbedUrl);

  return (
    <div className="page-wrap contact-page">
      <section className="contact-intro page-grid">
        <div>
          <p className="eyebrow">{contactContent.eyebrow}</p>
          <RevealHeading as="h1" lines={contactContent.titleLines} className="display-heading" />
          <p className="contact-lede">{contactContent.introduction}</p>
        </div>
      </section>

      <section className="contact-main page-grid" aria-label={contactContent.title}>
        <div className="contact-information">
          <dl className="contact-list">
            <div>
              <dt>{contactContent.addressLabel}</dt>
              <dd>{site.address}</dd>
            </div>
            <div>
              <dt>{contactContent.phoneLabel}</dt>
              <dd>{phoneHref ? <a href={phoneHref}>{site.phone}</a> : site.phone}</dd>
            </div>
            <div>
              <dt>{contactContent.emailLabel}</dt>
              <dd>{emailHref ? <a href={emailHref}>{site.email}</a> : site.email}</dd>
            </div>
            <div>
              <dt>{contactContent.hoursLabel}</dt>
              <dd>{site.hours}</dd>
            </div>
          </dl>
          {whatsappHref ? (
            <a className="button-line contact-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer">
              {contactContent.whatsappLabel}
            </a>
          ) : (
            <span className="button-line text-link-disabled" aria-disabled="true">
              {contactContent.whatsappLabel}
            </span>
          )}
          <SocialLinks className="contact-social-links" />
        </div>

        <div className="contact-form-column">
          <RevealHeading as="h2" lines={contactContent.formTitleLines} className="section-heading" />
          <EnquiryForm />
        </div>
      </section>

      <section className="map-section" aria-labelledby="map-heading">
        <div className="map-heading">
          <RevealHeading as="h2" lines={[contactContent.mapTitle]} className="section-heading" id="map-heading" />
          {mapUrl ? (
            <a className="text-link" href={mapUrl} target="_blank" rel="noreferrer">
              {contactContent.mapLink}
            </a>
          ) : (
            <span className="text-link text-link-disabled" aria-disabled="true">
              {contactContent.mapLink}
            </span>
          )}
        </div>
        <div className="map-frame">
          {mapUrl ? (
            <iframe
              src={mapUrl}
              title={contactContent.mapTitle}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : (
            <Placeholder label={`${contactContent.mapTitle} map placeholder`} />
          )}
        </div>
      </section>
    </div>
  );
}
