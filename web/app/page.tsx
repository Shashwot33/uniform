import type { Metadata } from 'next';
import { homeContent } from '../data/home';
import { processSteps } from '../data/process';
import { schoolLogos } from '../data/logos';
import { site } from '../data/site';
import BulkEstimator from './components/BulkEstimator';
import HomeHero from './components/HomeHero';
import HomeProcess from './components/HomeProcess';
import PartnerMarquee from './components/PartnerMarquee';
import UniformLookStudio from './components/UniformLookStudio';
import { publicFileExists } from './lib/public-file';
import { getWhatsAppHref } from './lib/site-links';
import './home-editorial.css';

export const metadata: Metadata = {
  title: `${site.brand} | Uniform makers`,
  description: site.description,
};

export default async function HomePage() {
  const [logos, steps] = await Promise.all([
    Promise.all(schoolLogos.map(async (logo) => ({
      ...logo,
      available: await publicFileExists(logo.file),
    }))),
    Promise.all(processSteps.map(async (step) => ({
      ...step,
      imageAvailable: await publicFileExists(step.image),
    }))),
  ]);
  const whatsAppHref = getWhatsAppHref();

  return (
    <>
      <HomeHero />
      <div className="home-page-content">
        <PartnerMarquee logos={logos} />
        <UniformLookStudio />
        <HomeProcess steps={steps} />
        <section className="home-estimator-section" id="estimator" aria-labelledby="estimator-heading">
          <div className="home-section-heading home-estimator-heading">
            <p className="eyebrow">{homeContent.estimator.eyebrow}</p>
            <h2 className="section-heading" id="estimator-heading">{homeContent.estimator.heading}</h2>
            <p>{homeContent.estimator.introduction}</p>
          </div>
          <BulkEstimator />
        </section>
        <section className="home-closing-band">
          <p className="eyebrow">06 / Start a conversation</p>
          <h2>{homeContent.closing.heading}</h2>
          <div className="home-closing-actions">
            {whatsAppHref && <a className="button-line" href={whatsAppHref} target="_blank" rel="noreferrer">
              {homeContent.closing.whatsapp}
            </a>}
            <a className="text-link" href="/contact">{homeContent.closing.enquiry}</a>
          </div>
        </section>
      </div>
    </>
  );
}
