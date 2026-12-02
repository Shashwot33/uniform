'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { categories, type CategorySlug } from '../../data/categories';
import { collectionImage } from '../../data/collection-images';
import styles from './HomeCollections.module.css';

const motionQuery = '(min-width: 1025px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const desktopSizes = '(max-width: 1024px) 1px, (max-width: 1360px) 40vw, 540px';

export default function HomeCollections() {
  const [active, setActive] = useState<CategorySlug>('school');
  const [exploded, setExploded] = useState<CategorySlug | null>(null);
  const dwell = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const frame = useRef<HTMLDivElement>(null);
  const current = categories.find(({ slug }) => slug === active) ?? categories[0];

  useEffect(() => () => clearTimeout(dwell.current), []);

  function stopScan() {
    clearTimeout(dwell.current);
    setExploded(null);
  }

  function preview(slug: CategorySlug, event: PointerEvent<HTMLAnchorElement>) {
    stopScan();
    setActive(slug);
    if (event.pointerType !== 'mouse' || !matchMedia(motionQuery).matches) return;
    dwell.current = setTimeout(() => {
      if (matchMedia(motionQuery).matches) setExploded(slug);
    }, 900);
  }

  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !matchMedia(motionQuery).matches) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    frame.current?.style.setProperty('--tilt-x', `${-(event.clientY - top - height / 2) / height * 5}deg`);
    frame.current?.style.setProperty('--tilt-y', `${(event.clientX - left - width / 2) / width * 6}deg`);
  }

  return (
    <section className={`atelier-section ${styles.section}`} aria-labelledby="atelier-category-title" data-warmth="1"
      onPointerMove={tilt}
      onPointerLeave={() => {
        stopScan();
        frame.current?.style.removeProperty('--tilt-x');
        frame.current?.style.removeProperty('--tilt-y');
      }}>
      <div className={styles.copy}>
        <header className="atelier-heading">
          <p className="eyebrow">04 / The collections</p>
          <h2 id="atelier-category-title" data-reveal-heading>Uniforms for <em>your institution.</em></h2>
        </header>
        <nav className={styles.rows} aria-label="Uniform collections">
          {categories.map(({ slug, number, name }) => (
            <Link className={`atelier-category ${styles.row}`} key={slug} href={`/categories/${slug}`}
              data-active={slug === active} onPointerEnter={(event) => preview(slug, event)} onPointerLeave={stopScan}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) {
                  stopScan();
                  setActive(slug);
                }
              }}>
              <span className={styles.number} aria-hidden="true">{number}</span>
              <span className={styles.name}>{name}</span>
              <span className={styles.arrow} aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
      </div>

      <figure className={styles.preview}>
        <div className={styles.frameSpace}>
          <div className={`${styles.frame} ${styles.tilt}`} ref={frame}>
            {categories.map(({ slug, name }) => (
              <div key={slug} className={styles.slide} data-active={active === slug}
                data-exploded={active === slug && exploded === slug} aria-hidden={active !== slug}>
                <Image src={collectionImage(slug, 'assembled')} alt={`${name} uniform`} fill
                  sizes={desktopSizes} className={styles.assembled} />
                <Image src={collectionImage(slug, 'exploded')} alt="" fill
                  sizes={desktopSizes} className={styles.exploded} />
                <span className={styles.scanner} aria-hidden="true" />
              </div>
            ))}
            <span className={styles.sweep} key={active} aria-hidden="true" />
          </div>
        </div>
        <figcaption className={styles.caption}>
          <div><h3>{current.name}</h3><p>{current.description}</p></div>
          <Link href={`/categories/${current.slug}`} className={styles.view} aria-label={`View collection: ${current.name}`}>
            View collection <span aria-hidden="true">↗</span>
          </Link>
        </figcaption>
      </figure>

      <div className={styles.cards}>
        {categories.map(({ slug, name, description }) => (
          <Link className={`atelier-category ${styles.card}`} key={slug} href={`/categories/${slug}`}>
            <div className={styles.frame}>
              <div className={styles.portrait}>
                <Image src={collectionImage(slug, 'assembled')} alt="" fill sizes="(max-width: 460px) 90vw, 440px" />
              </div>
            </div>
            <div className={styles.caption}>
              <div><h3>{name}</h3><p>{description}</p></div>
              <span className={styles.view}>View collection <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
