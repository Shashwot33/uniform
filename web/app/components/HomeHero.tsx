import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { catalog, type CatalogCategorySlug } from '../../data/catalog';
import { collectionImage } from '../../data/collection-images';
import { homeContent } from '../../data/home';
import { money } from '../../data/shop';
import { site } from '../../data/site';

const looks = [
  { category: 'school', pieces: ['blazer', 'shirt', 'tie', 'trousers'] },
  { category: 'college', pieces: ['jacket', 'tshirt', 'track-pants', 'sneakers'] },
  { category: 'hospital', pieces: ['lab-coat', 'shirt', 'trousers'] },
] as const satisfies ReadonlyArray<{ category: CatalogCategorySlug; pieces: readonly string[] }>;

export default function HomeHero() {
  return (
    <section className="atelier-hero" aria-labelledby="home-hero-title" data-warmth="0">
      <div className="atelier-hero-copy">
        <p className="eyebrow">01 / Uniform makers · {site.city}</p>
        <h1 id="home-hero-title" data-reveal-heading>Uniforms for schools, <em>colleges and hospitals.</em></h1>
        <p data-reveal>{homeContent.hero.introduction}</p>
        <div className="atelier-actions" data-reveal>
          <Link className="button-line" href="/categories">Explore uniforms <span aria-hidden="true">↗</span></Link>
          <Link className="text-link" data-magnetic href="/contact">{homeContent.hero.quoteLabel} <span aria-hidden="true">↗</span></Link>
        </div>
        <span className="atelier-scroll-cue" aria-hidden="true" />
      </div>
      <div className="hero-workroom">
        <div className="hero-aura" aria-hidden="true" />
        <div className="hero-dust" aria-hidden="true">
          {Array.from({ length: 20 }, (_, index) => (
            <i key={index} style={{
              '--dust-x': `${(index * 37 + 7) % 100}%`,
              '--dust-y': `${(index * 23 + 13) % 100}%`,
              '--drift': `${7 + index % 9}s`,
              '--delay': `-${index % 12}s`,
            } as CSSProperties} />
          ))}
        </div>
        {looks.map((look, index) => {
          const collection = catalog[look.category];
          return (
            <figure className="hero-look" key={look.category} data-hero-sector={look.category}
              style={{ '--look-index': index } as CSSProperties}>
              <div className="hero-look-entry">
                <div className="hero-look-hover">
                  <div className="hero-look-float">
                    <div className="hero-look-depth">
                      <div className="hero-look-art">
                        <div className="hero-look-flash" aria-hidden="true" />
                        <Image className="hero-assembled" fill alt={`${collection.name} uniform`}
                          preload={index === 0} sizes="(max-width: 1024px) 72vw, 38vw"
                          src={collectionImage(look.category, 'assembled')} />
                        <Image className="hero-exploded" fill alt="" loading="eager"
                          sizes="(max-width: 1024px) 72vw, 38vw"
                          src={collectionImage(look.category, 'exploded')} />
                        <span className="hero-scan" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <figcaption className="hero-look-caption">
                <p className="eyebrow">{collection.name}</p>
                <ul>{look.pieces.map((slug) => {
                  const piece = collection.genders.men.pieces.find((item) => item.slug === slug);
                  if (!piece) throw new Error(`Unknown hero garment: ${look.category}/men/${slug}`);
                  return (
                    <li key={slug}>
                      <span className="hero-leader" aria-hidden="true" />
                      <Link href={`/categories/${look.category}/men/${slug}`}>
                        <span>{piece.name}</span><span>{money(piece.price)}</span>
                      </Link>
                    </li>
                  );
                })}</ul>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
