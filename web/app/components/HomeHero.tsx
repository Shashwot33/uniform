import Link from 'next/link';
import Image from 'next/image';
import { site } from '../../data/site';
import { homeContent } from '../../data/home';

export default function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <div className="hero-scene" aria-hidden="true">
        <Image src="/img/uniform-atelier.webp" alt="" fill sizes="100vw" preload />
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-copy">
        <p className="eyebrow">Uniform makers · {site.city}</p>
        <h1 className="home-hero-heading" id="home-hero-title">
          <span>Uniforms,</span>
          <span><em>tailored to belong.</em></span>
        </h1>
        <p className="home-hero-introduction">{homeContent.hero.introduction}</p>
        <div className="hero-actions">
          <Link className="shop-primary" href="/categories">Explore uniforms <span aria-hidden="true">↗</span></Link>
          <Link className="hero-secondary-link" href="/contact">{homeContent.hero.quoteLabel}<span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
