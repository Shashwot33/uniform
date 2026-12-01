import Image from 'next/image';
import Link from 'next/link';
import { aboutContent } from '../../data/about';
import { schoolLogos } from '../../data/logos';
import { processSteps } from '../../data/process';
import { site } from '../../data/site';
import { publicFileExists } from '../lib/public-file';
import { getWhatsAppHref } from '../lib/site-links';
import LogoGrid from '../components/LogoGrid';
import ProcessTimeline from '../components/ProcessTimeline';
import RevealHeading from '../components/RevealHeading';

export default async function AboutPage() {
  const [steps, logos] = await Promise.all([
    Promise.all(
      processSteps.map(async (step) => ({
        ...step,
        imageAvailable: await publicFileExists(step.image),
      })),
    ),
    Promise.all(
      schoolLogos.map(async (logo) => ({
        ...logo,
        available: await publicFileExists(logo.file),
      })),
    ),
  ]);
  const whatsappHref = getWhatsAppHref();

  return (
    <div className="page-wrap about-page">
      <section className="about-intro page-grid">
        <div className="about-intro-copy">
          <p className="eyebrow">{aboutContent.eyebrow}</p>
          <Image src="/logos/uniform-world.svg" alt="Uniform World crest" width={68} height={68} />
          <RevealHeading as="h1" lines={aboutContent.titleLines} className="display-heading" />
          <p className="about-lede">{aboutContent.introduction}</p>
        </div>
        <div className="about-facts">
          {aboutContent.facts.map((fact) => (
            <div className="about-fact" key={fact.label}>
              <span className="about-fact-number">{fact.number}</span>
              <span className="small-label">{fact.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="partner-section page-grid" aria-labelledby="partners-heading">
        <div className="section-lead">
          <p className="eyebrow">{aboutContent.partnersEyebrow}</p>
          <RevealHeading
            as="h2"
            lines={aboutContent.partnersTitleLines}
            className="section-heading"
            id="partners-heading"
          />
        </div>
        <LogoGrid logos={logos} />
      </section>

      <section className="process-section" aria-labelledby="process-heading">
        <div className="process-section-heading page-grid">
          <p className="eyebrow">{aboutContent.processEyebrow}</p>
          <RevealHeading
            as="h2"
            lines={aboutContent.processTitleLines}
            className="section-heading"
            id="process-heading"
          />
        </div>
        <ProcessTimeline steps={steps} />
      </section>

      <section className="about-requirements page-grid">
        <div className="requirement-column">
          <p className="eyebrow">{aboutContent.whatWeNeedEyebrow}</p>
          <RevealHeading as="h2" lines={aboutContent.whatWeNeedTitleLines} className="section-heading" />
          <ul className="plain-list">
            {aboutContent.whatWeNeed.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className="requirement-column">
          <p className="eyebrow">{aboutContent.whatYouGetEyebrow}</p>
          <RevealHeading as="h2" lines={aboutContent.whatYouGetTitleLines} className="section-heading" />
          <ul className="plain-list">
            {aboutContent.whatYouGet.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="about-closing page-grid">
        <RevealHeading as="h2" lines={aboutContent.closingLines} className="about-closing-heading" />
        <div className="closing-actions">
          <Link className="button-line" href="/contact">{aboutContent.contactLink}</Link>
          {whatsappHref ? (
            <a className="text-link" href={whatsappHref} target="_blank" rel="noreferrer">
              {aboutContent.whatsappLink}
            </a>
          ) : (
            <span className="text-link text-link-disabled" aria-disabled="true">
              {aboutContent.whatsappLink} · {site.whatsapp}
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
