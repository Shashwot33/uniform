import type { Metadata } from 'next';
import { homeContent } from '../data/home';
import { categories } from '../data/categories';
import { processSteps } from '../data/process';
import { schoolLogos } from '../data/logos';
import { site } from '../data/site';
import BulkEstimator from './components/BulkEstimator';
import CategoryRows from './components/CategoryRows';
import HeroExplosion from './components/HeroExplosion';
import HomeProcess from './components/HomeProcess';
import PartnerMarquee from './components/PartnerMarquee';
import UniformLookStudio from './components/UniformLookStudio';
import { publicFileExists } from './lib/public-file';
import { getWhatsAppHref } from './lib/site-links';

export const metadata: Metadata = {
  title: `${site.brand} | Uniform makers`,
  description: site.description,
};

export default async function HomePage() {
  const [heroImageAvailable, logos, steps] = await Promise.all([
    publicFileExists('/img/assembled.png'),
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
      <HeroExplosion imageAvailable={heroImageAvailable} />
      <div className="home-page-content">
        <PartnerMarquee logos={logos} />
        <CategoryRows categories={categories} />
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
