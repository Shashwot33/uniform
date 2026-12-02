import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { homeContent } from '../data/home';
import { tryOnEnabled } from '../data/features';
import { categories } from '../data/categories';
import { processSteps } from '../data/process';
import { schoolLogos } from '../data/logos';
import { site } from '../data/site';
import BulkEstimator from './components/BulkEstimator';
import HomeHero from './components/HomeHero';
import HomeProcess from './components/HomeProcess';
import HomeMotion from './components/HomeMotion';
import AtelierNumbers from './components/AtelierNumbers';
import AtelierMarqueePause from './components/AtelierMarqueePause';
import UniformLookStudio from './components/UniformLookStudio';
import { publicFileExists } from './lib/public-file';
import { getWhatsAppHref } from './lib/site-links';
import './atelier-home.css';

export const metadata: Metadata = { title: `${site.brand} | Uniform makers`, description: site.description };

async function photo(path: string) {
  return await publicFileExists(path) ? path : undefined;
}

export default async function HomePage() {
  const [logos, steps, hero, categoryPhotos, craftPhotos] = await Promise.all([
    Promise.all(schoolLogos.map(async (logo) => ({ ...logo, available: await publicFileExists(logo.file) }))),
    Promise.all(processSteps.map(async (step) => ({ ...step, imageAvailable: await publicFileExists(step.image) }))),
    photo('/home/hero-atelier.webp'),
    Promise.all(categories.map(async ({ slug }) =>
      await photo(`/home/cat-${slug}.webp`) ?? await photo(`/uniform-studio/collections/${slug}-1.webp`))),
    Promise.all(homeContent.craft.map(async ({ image }, index) =>
      await photo(`/home/${image}.webp`) ?? await photo(`/img/process/step-${index + 3}.webp`))),
  ]);
  const whatsAppHref = getWhatsAppHref();

  return <div className="atelier-home">
    <HomeMotion />
    <HomeHero image={hero ?? '/img/uniform-atelier.webp'} />
    <section className="atelier-crests atelier-section" aria-label={homeContent.partners.label} data-warmth=".7">
      <div className="atelier-crest-heading"><p className="eyebrow">02 / {homeContent.partners.label}</p>
        <p>{logos.length} {homeContent.partners.countLabel}</p><AtelierMarqueePause /></div>
      {[0, 1].map((row) => <div className="atelier-marquee" key={row} aria-hidden={row === 1}>
        <div className="atelier-crest-track" data-direction={row ? '1' : '-1'}>
          {[0, 1].map((set) => <div className="atelier-crest-set" key={set} aria-hidden={set === 1}>
            {logos.map((logo) => <span key={logo.name}>
              {logo.available && <Image src={logo.file} alt="" width={52} height={58} />}{logo.name}
            </span>)}
          </div>)}
        </div>
      </div>)}
    </section>
    <AtelierNumbers />
    <section className="atelier-categories atelier-section" aria-labelledby="atelier-category-title" data-warmth="1">
      <header className="atelier-heading"><p className="eyebrow">04 / The collections</p>
        <h2 id="atelier-category-title" data-reveal-heading>Uniforms for <em>your institution.</em></h2></header>
      <div className="atelier-category-rows">
        {categories.map((category, index) => <Link className="atelier-category" key={category.slug}
            href={`/categories/${category.slug}`} data-cursor="view">
          <span className="atelier-category-number">{category.number}</span>
          <span className="atelier-category-name">{category.name}</span>
          <span className="atelier-category-image" aria-hidden="true">
            {categoryPhotos[index] ? <Image src={categoryPhotos[index]} alt="" fill sizes="(max-width: 959px) 90vw, 28vw" /> : category.name}
          </span>
          <span className="atelier-category-arrow" aria-hidden="true">↗</span>
        </Link>)}
      </div>
    </section>
    <div className="atelier-studio atelier-section" data-warmth=".35">
      <p className="eyebrow">05 / The fitting room</p>
      <UniformLookStudio atelier />
      {tryOnEnabled && <Link className="button-line atelier-studio-action" data-magnetic href="/tryon">Open the full try-on <span aria-hidden="true">↗</span></Link>}
    </div>
    <section className="atelier-craft atelier-section" data-warmth=".55" aria-labelledby="atelier-craft-title">
      <header className="atelier-heading">
        <p className="eyebrow">06 / In the workshop</p>
        <h2 id="atelier-craft-title" data-reveal-heading>Cut, stitched and <em>checked by hand.</em></h2>
        <svg viewBox="0 0 350 64" className="atelier-craft-thread" aria-hidden="true"><path pathLength="1" data-thread d="M3 42c36-63 81 31 122 4S201 6 240 32s68 30 104-18" /></svg>
        <div className="atelier-craft-claims" aria-hidden="true">
          {homeContent.craft.map((step, index) => <div key={step.title} data-craft-claim={index} data-active={index === 0}>
            <span className="eyebrow">0{index + 1}</span><h3>{step.title}</h3><p>{step.detail}</p>
          </div>)}
        </div>
      </header>
      <div className="atelier-craft-sequence">
        {homeContent.craft.map((step, index) => <article key={step.title} data-craft-step={index}>
          <div className="atelier-craft-photo" data-reveal-image>
            {craftPhotos[index] ? <Image src={craftPhotos[index]} alt="" sizes="(max-width: 959px) 90vw, 45vw" fill /> : <span>{step.title}</span>}
          </div>
          <div className="atelier-craft-caption" data-reveal><span className="eyebrow">0{index + 1}</span><h3>{step.title}</h3><p>{step.detail}</p></div>
        </article>)}
      </div>
    </section>
    <HomeProcess steps={steps} />
    <section className="atelier-estimator atelier-section" id="estimator" data-warmth=".65" aria-labelledby="estimator-heading">
      <header className="atelier-heading">
        <p className="eyebrow">08 / Plan your order</p>
        <h2 id="estimator-heading" data-reveal-heading>A clearer idea of <em>your uniform budget.</em></h2>
        <p data-reveal>{homeContent.estimator.introduction}</p>
      </header>
      <BulkEstimator />
    </section>
    <section className="atelier-closing atelier-section" data-warmth="1">
      <svg className="atelier-bow" viewBox="0 0 300 132" aria-hidden="true"><path data-thread pathLength="1" d="M3 101c80 23 128-46 153-54 60-53 82 42 10 26C79 61 84 4 122 31c31 23 37 67 92 91" /></svg>
      <p className="eyebrow">09 / Start a conversation</p>
      <h2 data-reveal-heading>Tell us the date you need the uniforms. <em>We will work back from it.</em></h2>
      <div className="atelier-actions" data-reveal>
        {whatsAppHref && <a className="button-line" href={whatsAppHref} target="_blank" rel="noreferrer">{homeContent.closing.whatsapp}</a>}
        <Link className="text-link" href="/contact">{homeContent.closing.enquiry}</Link>
      </div>
    </section>
  </div>;
}
