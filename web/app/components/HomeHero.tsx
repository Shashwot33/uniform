import Link from 'next/link';
import Image from 'next/image';
import { site } from '../../data/site';
import { homeContent } from '../../data/home';

const cutouts = [
  '/images/no-background/uniform-world-assembled-v2/item_1.png',
  '/images/no-background/uniform-world-assembled-v2/item_2.png',
  '/images/no-background/uniform-world-assembled-v2/item_3.png',
  '/images/no-background/uniform-world-exploded-v2/item_1.png',
  '/images/no-background/uniform-world-exploded-v2/item_2.png',
  '/images/no-background/uniform-world-exploded-v2/item_3.png',
];

export default function HomeHero({ image }: { image: string }) {
  return <section className="atelier-hero" aria-labelledby="home-hero-title" data-warmth="0">
    <div className="atelier-hero-portrait">
      <Image src={image} alt="" fill sizes="100vw" priority />
    </div>
    <div className="atelier-hero-stage" aria-hidden="true">
      {cutouts.map((src, index) => <div className={`atelier-garment garment-${index}`} key={src}>
        <Image src={src} fill sizes="(min-width: 960px) 28vw, 1px" alt="" />
      </div>)}
      <svg className="atelier-hero-thread" viewBox="0 0 800 650" fill="none">
        <path data-thread pathLength="1" d="M48 590C152 510 234 577 321 420S576 410 615 250 526 168 745 61" />
      </svg>
    </div>
    <div className="atelier-hero-copy">
      <p className="eyebrow">01 / Uniform makers · {site.city}</p>
      <h1 id="home-hero-title" data-reveal-heading>Uniforms for schools, <em>colleges and hospitals.</em></h1>
      <p data-reveal>{homeContent.hero.introduction}</p>
      <div className="atelier-actions" data-reveal>
        <Link className="button-line" href="/categories">Explore uniforms <span aria-hidden="true">↗</span></Link>
        <Link className="text-link" href="/contact">{homeContent.hero.quoteLabel} <span aria-hidden="true">↗</span></Link>
      </div>
      <span className="atelier-scroll-cue" aria-hidden="true" />
    </div>
    <svg className="atelier-badge" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="atelier-badge-path" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0" /></defs>
      <text><textPath href="#atelier-badge-path" textLength="265">Kathmandu Valley · Made to measure · </textPath></text>
      <path d="M52 68l16-16m-13 13 3 3" />
    </svg>
  </section>;
}
