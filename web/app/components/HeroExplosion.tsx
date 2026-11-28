'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '../../data/site';
import { homeContent } from '../../data/home';

type Tile = {
  id: string;
  column: number;
  row: number;
  columns: number;
  rows: number;
  offsetX: number;
  offsetY: number;
  scatter: number;
  z: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
};

function createTiles(columns: number, rows: number): Tile[] {
  let seed = 98173;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    return {
      id: `${columns}-${index}`,
      column,
      row,
      columns,
      rows,
      offsetX: (column - (columns - 1) / 2) / (columns / 2),
      offsetY: (row - (rows - 1) / 2) / (rows / 2),
      scatter: 0.5 + random() * 0.7,
      z: 300 + random() * 800,
      rotateX: (random() * 2 - 1) * 160,
      rotateY: (random() * 2 - 1) * 160,
      rotateZ: (random() * 2 - 1) * 160,
    };
  });
}

const desktopTiles = createTiles(12, 7);
const mobileTiles = createTiles(6, 4);

function TileGrid({
  tiles,
  className,
  containerRef,
}: {
  tiles: Tile[];
  className: string;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className={`hero-tile-group ${className}`} aria-hidden="true" ref={containerRef}>
      {tiles.map((tile) => (
        <div
          className="hero-tile"
          key={tile.id}
          style={{
            '--tile-column': tile.column,
            '--tile-row': tile.row,
            '--tile-columns': tile.columns,
            '--tile-rows': tile.rows,
            '--tile-bg-width': `${tile.columns * 100}%`,
            '--tile-bg-height': `${tile.rows * 100}%`,
            '--tile-x': `${(tile.column / (tile.columns - 1)) * 100}%`,
            '--tile-y': `${(tile.row / (tile.rows - 1)) * 100}%`,
          } as CSSProperties}
          data-offset-x={tile.offsetX}
          data-offset-y={tile.offsetY}
          data-scatter={tile.scatter}
          data-depth={tile.z}
          data-rotate-x={tile.rotateX}
          data-rotate-y={tile.rotateY}
          data-rotate-z={tile.rotateZ}
        />
      ))}
    </div>
  );
}

export default function HeroExplosion({ imageAvailable }: { imageAvailable: boolean }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const desktopRef = useRef<HTMLDivElement | null>(null);
  const mobileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!imageAvailable) return;
    const scrollSection = scrollRef.current;
    const hero = heroRef.current;
    const scene = sceneRef.current;
    const text = textRef.current;
    if (!scrollSection || !hero || !scene || !text) {
      throw new Error('Hero animation elements are missing.');
    }

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(
      {
        desktop: '(min-width: 701px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 700px) and (prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const conditions = context.conditions;
        const mobile = Boolean(conditions?.mobile);
        const grid = mobile ? mobileRef.current : desktopRef.current;
        if (!grid) throw new Error('Hero tile grid is missing.');

        const tiles = Array.from(grid.children) as HTMLElement[];
        const intro = gsap.fromTo(scene, { scale: 1.08 }, {
          scale: 1,
          duration: 2,
          ease: 'power2.out',
        });
        const movementDuration = 1;
        const movementStagger = 0.72;
        const animationDuration = movementDuration + movementStagger;
        const fadeDuration = 0.25;
        const fadeStagger = animationDuration * 0.25 - fadeDuration;
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scrollSection,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(
            text,
            { y: -60, autoAlpha: 0, duration: animationDuration / 3, ease: 'none' },
            0,
          )
          .to(
            scene,
            {
              rotationY: 28,
              rotationX: -8,
              scale: 1.25,
              transformOrigin: 'center center',
              duration: animationDuration,
            },
            0,
          )
          .to(
            tiles,
            {
              x: (index) => {
                const tile = tiles[index];
                return Number(tile.dataset.offsetX) * window.innerWidth * Number(tile.dataset.scatter);
              },
              y: (index) => {
                const tile = tiles[index];
                return Number(tile.dataset.offsetY) * window.innerHeight * Number(tile.dataset.scatter);
              },
              z: (_, element) => Number((element as HTMLElement).dataset.depth),
              rotationX: (_, element) => Number((element as HTMLElement).dataset.rotateX),
              rotationY: (_, element) => Number((element as HTMLElement).dataset.rotateY),
              rotationZ: (_, element) => Number((element as HTMLElement).dataset.rotateZ),
              stagger: {
                grid: [mobile ? 4 : 7, mobile ? 6 : 12],
                from: 'center',
                amount: movementStagger,
                ease: 'none',
              },
              duration: movementDuration,
              ease: 'none',
            },
            0,
          )
          .to(
            tiles,
            {
              opacity: 0,
              duration: fadeDuration,
              stagger: {
                grid: [mobile ? 4 : 7, mobile ? 6 : 12],
                from: 'center',
                amount: fadeStagger,
                ease: 'none',
              },
            },
            animationDuration * 0.75,
          );

        return () => {
          intro.kill();
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      },
    );
    return () => media.revert();
  }, []);

  return (
    <div className="home-hero-scroll" ref={scrollRef} data-image-available={imageAvailable}>
      <section
        className="home-hero"
        ref={heroRef}
        data-image-available={imageAvailable}
        aria-label="Uniforms for schools, colleges and hospitals"
      >
        <div className="hero-scene" ref={sceneRef} aria-hidden="true">
          <div className="hero-still" />
          <TileGrid tiles={desktopTiles} className="hero-tile-desktop" containerRef={desktopRef} />
          <TileGrid tiles={mobileTiles} className="hero-tile-mobile" containerRef={mobileRef} />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-copy" ref={textRef}>
          <p className="eyebrow">Uniform makers, {site.city}</p>
          <h1 className="home-hero-heading">
            <span>{homeContent.hero.lines[0]}</span>
            <span><em>{homeContent.hero.lines[1]}</em></span>
          </h1>
          <p className="home-hero-introduction">{homeContent.hero.introduction}</p>
          <div className="hero-actions">
            <Link className="button-line" href="/contact">{homeContent.hero.quoteLabel}</Link>
            <a className="hero-secondary-link" href="#estimator">{homeContent.hero.estimatorLabel}<span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <span className="hero-image-label" aria-hidden="true">Uniforms, assembled</span>
      </section>
    </div>
  );
}
