'use client';

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CategorySlug } from '../../data/categories';
import type { CatalogPiece } from '../../data/catalog';
import type { Gender } from '../lib/pricing';
import { formatRupees } from '../lib/pricing';
import Odometer from './Odometer';
import PieceArtwork from './PieceArtwork';

export const DEBUG_LAYOUT = false;

type Point = { x: number; y: number };
type PieceLayout = {
  assembled: Point & { width: number };
  exploded: Point & { width: number; rotation: number };
  tag: Point;
  line: { x1: number; y1: number; x2: number; y2: number };
};
type DebugPosition = { x: number; y: number; width: number; rotation: number };
type ScenePiece = CatalogPiece & { fallbackImage?: string };

const layouts: Record<CategorySlug, Record<Gender, Record<string, PieceLayout>>> = {
  school: {
    men: {
      blazer: { assembled: { x: 49, y: 33, width: 25 }, exploded: { x: 22, y: 24, width: 20, rotation: -8 }, tag: { x: 2, y: 14 }, line: { x1: 21, y1: 23, x2: 17, y2: 21 } },
      shirt: { assembled: { x: 51, y: 34, width: 21 }, exploded: { x: 61, y: 22, width: 18, rotation: 7 }, tag: { x: 77, y: 10 }, line: { x1: 70, y1: 22, x2: 78, y2: 20 } },
      trousers: { assembled: { x: 50, y: 58, width: 22 }, exploded: { x: 44, y: 65, width: 19, rotation: -4 }, tag: { x: 68, y: 73 }, line: { x1: 54, y1: 65, x2: 68, y2: 82 } },
    },
    women: {
      blazer: { assembled: { x: 49, y: 33, width: 25 }, exploded: { x: 22, y: 24, width: 20, rotation: -8 }, tag: { x: 2, y: 14 }, line: { x1: 21, y1: 23, x2: 17, y2: 21 } },
      shirt: { assembled: { x: 51, y: 34, width: 21 }, exploded: { x: 61, y: 22, width: 18, rotation: 7 }, tag: { x: 77, y: 10 }, line: { x1: 70, y1: 22, x2: 78, y2: 20 } },
      skirt: { assembled: { x: 50, y: 58, width: 22 }, exploded: { x: 44, y: 65, width: 19, rotation: -4 }, tag: { x: 68, y: 73 }, line: { x1: 54, y1: 65, x2: 68, y2: 82 } },
    },
  },
  college: {
    men: {
      jacket: { assembled: { x: 49, y: 31, width: 26 }, exploded: { x: 24, y: 20, width: 20, rotation: -9 }, tag: { x: 2, y: 9 }, line: { x1: 22, y1: 20, x2: 17, y2: 16 } },
      tshirt: { assembled: { x: 51, y: 32, width: 21 }, exploded: { x: 63, y: 17, width: 17, rotation: 8 }, tag: { x: 79, y: 5 }, line: { x1: 70, y1: 18, x2: 80, y2: 14 } },
      'track-pants': { assembled: { x: 50, y: 56, width: 23 }, exploded: { x: 39, y: 63, width: 19, rotation: -5 }, tag: { x: 63, y: 72 }, line: { x1: 51, y1: 64, x2: 65, y2: 81 } },
      sneakers: { assembled: { x: 50, y: 77, width: 18 }, exploded: { x: 68, y: 69, width: 15, rotation: 7 }, tag: { x: 78, y: 83 }, line: { x1: 75, y1: 72, x2: 80, y2: 87 } },
    },
    women: {
      jacket: { assembled: { x: 49, y: 31, width: 26 }, exploded: { x: 24, y: 20, width: 20, rotation: -9 }, tag: { x: 2, y: 9 }, line: { x1: 22, y1: 20, x2: 17, y2: 16 } },
      tshirt: { assembled: { x: 51, y: 32, width: 21 }, exploded: { x: 63, y: 17, width: 17, rotation: 8 }, tag: { x: 79, y: 5 }, line: { x1: 70, y1: 18, x2: 80, y2: 14 } },
      'track-pants': { assembled: { x: 50, y: 56, width: 23 }, exploded: { x: 39, y: 63, width: 19, rotation: -5 }, tag: { x: 63, y: 72 }, line: { x1: 51, y1: 64, x2: 65, y2: 81 } },
      sneakers: { assembled: { x: 50, y: 77, width: 18 }, exploded: { x: 68, y: 69, width: 15, rotation: 7 }, tag: { x: 78, y: 83 }, line: { x1: 75, y1: 72, x2: 80, y2: 87 } },
    },
  },
  hospital: {
    men: {
      'lab-coat': { assembled: { x: 49, y: 32, width: 26 }, exploded: { x: 22, y: 24, width: 21, rotation: -7 }, tag: { x: 2, y: 14 }, line: { x1: 21, y1: 23, x2: 17, y2: 21 } },
      shirt: { assembled: { x: 51, y: 33, width: 21 }, exploded: { x: 62, y: 22, width: 18, rotation: 8 }, tag: { x: 78, y: 10 }, line: { x1: 71, y1: 22, x2: 79, y2: 20 } },
      trousers: { assembled: { x: 50, y: 59, width: 22 }, exploded: { x: 43, y: 66, width: 19, rotation: -4 }, tag: { x: 68, y: 74 }, line: { x1: 54, y1: 66, x2: 68, y2: 83 } },
    },
    women: {
      'lab-coat': { assembled: { x: 49, y: 32, width: 26 }, exploded: { x: 22, y: 24, width: 21, rotation: -7 }, tag: { x: 2, y: 14 }, line: { x1: 21, y1: 23, x2: 17, y2: 21 } },
      shirt: { assembled: { x: 51, y: 33, width: 21 }, exploded: { x: 62, y: 22, width: 18, rotation: 8 }, tag: { x: 78, y: 10 }, line: { x1: 71, y1: 22, x2: 79, y2: 20 } },
      trousers: { assembled: { x: 50, y: 59, width: 22 }, exploded: { x: 43, y: 66, width: 19, rotation: -4 }, tag: { x: 68, y: 74 }, line: { x1: 54, y1: 66, x2: 68, y2: 83 } },
    },
  },
};

function itemHref(category: CategorySlug, gender: Gender, slug: string): string {
  return `/categories/${category}/${gender}/${slug}`;
}

export default function CategoryScene({
  category,
  gender,
  pieces,
}: {
  category: CategorySlug;
  gender: Gender;
  pieces: ScenePiece[];
}) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [tagsActive, setTagsActive] = useState(false);
  const [staticScene, setStaticScene] = useState(false);
  const [debugPositions, setDebugPositions] = useState<Record<string, DebugPosition>>({});
  const [debugSelected, setDebugSelected] = useState<string | null>(null);
  const categoryLayouts = layouts[category][gender];
  const sceneLayout = useMemo(() => pieces.map((piece) => {
    const configured = categoryLayouts[piece.slug];
    if (!configured) throw new Error(`Missing scene layout for ${category}/${gender}/${piece.slug}.`);
    return { piece, configured };
  }), [category, gender, categoryLayouts, pieces]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) throw new Error('Category scene section is missing.');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    if (DEBUG_LAYOUT || reducedMotion || mobile) {
      setStaticScene(true);
      setExploded(true);
      setTagsActive(true);
      if (!reducedMotion && !DEBUG_LAYOUT) {
        const enteringPieces = section.querySelectorAll<HTMLElement>(
          mobile ? '.scene-mobile-piece' : '.scene-piece .piece-artwork',
        );
        const entrance = gsap.fromTo(
          enteringPieces,
          { autoAlpha: 0, scale: 0.88 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.42,
            stagger: 0.04,
            ease: 'power2.out',
            onComplete: () => gsap.set(enteringPieces, { clearProps: 'opacity,visibility,scale' }),
          },
        );
        return () => entrance.kill();
      }
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 701px) and (prefers-reduced-motion: no-preference)', () => {
      const pieceElements = Array.from(section.querySelectorAll<HTMLElement>('.scene-piece'));
      const pieceArtworks = section.querySelectorAll<HTMLElement>('.scene-piece .piece-artwork');
      const tagElements = Array.from(section.querySelectorAll<HTMLElement>('.scene-tag'));
      const lineElements = Array.from(section.querySelectorAll<SVGPathElement>('.scene-connector'));
      const entrance = gsap.fromTo(
        pieceArtworks,
        { autoAlpha: 0, scale: 0.88 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.42,
          stagger: 0.04,
          ease: 'power2.out',
          onComplete: () => {
            gsap.set(pieceArtworks, { clearProps: 'opacity,visibility,scale' });
            ScrollTrigger.refresh();
          },
        },
      );
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
          onUpdate: ({ progress }) => {
            setExploded(progress >= 0.96);
            setTagsActive(progress >= 0.69);
          },
        },
      });

      sceneLayout.forEach(({ piece, configured }, index) => {
        const tagStart = 0.91 + index * 0.1;
        timeline.to(pieceElements[index], {
          left: `${configured.exploded.x}%`,
          top: `${configured.exploded.y}%`,
          width: `${configured.exploded.width}%`,
          rotation: configured.exploded.rotation,
          scale: 1.06,
          filter: 'drop-shadow(0 18px 20px rgba(0, 0, 0, 0.28))',
          ease: 'none',
          duration: 0.62,
        }, index * 0.07);
        timeline.to(lineElements[index], {
          strokeDashoffset: 0,
          ease: 'none',
          duration: 0.08,
        }, tagStart - 0.09);
        timeline.to(tagElements[index], {
          autoAlpha: 1,
          y: 0,
          duration: 0.09,
          ease: 'power2.out',
        }, tagStart);
      });

      return () => {
        entrance.kill();
        timeline.kill();
      };
    });

    return () => mm.revert();
  }, [category, gender, sceneLayout]);

  const choosePiece = (slug: string, event: MouseEvent<HTMLAnchorElement>) => {
    if (DEBUG_LAYOUT) {
      event.preventDefault();
      setDebugSelected(slug);
      event.currentTarget.focus();
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();

    const section = sectionRef.current;
    const target = section?.querySelector<HTMLAnchorElement>(`.scene-piece[data-piece="${slug}"]`);
    if (!section || !target) throw new Error(`Scene piece ${slug} is missing.`);
    const otherElements = section.querySelectorAll<HTMLElement>(
      `.scene-piece:not([data-piece="${slug}"]), .scene-tag:not([data-piece="${slug}"]), .scene-connector-wrap`,
    );
    gsap.to(otherElements, { autoAlpha: 0, duration: 0.2, ease: 'power1.out' });
    gsap.to(target, {
      left: '50%',
      top: '50%',
      scale: 1.3,
      rotation: 0,
      duration: 0.5,
      ease: 'power3.inOut',
      onComplete: () => router.push(itemHref(category, gender, slug)),
    });
  };

  const handleDebugKey = (slug: string, event: KeyboardEvent<HTMLAnchorElement>) => {
    if (!DEBUG_LAYOUT) return;
    const configured = categoryLayouts[slug];
    const current = debugPositions[slug] ?? {
      x: configured.exploded.x,
      y: configured.exploded.y,
      width: configured.exploded.width,
      rotation: configured.exploded.rotation,
    };
    const step = event.shiftKey ? 1 : 0.2;
    let update: DebugPosition | null = null;
    if (event.key === 'ArrowLeft') update = { ...current, x: Math.max(0, current.x - step) };
    if (event.key === 'ArrowRight') update = { ...current, x: Math.min(100, current.x + step) };
    if (event.key === 'ArrowUp') update = { ...current, y: Math.max(0, current.y - step) };
    if (event.key === 'ArrowDown') update = { ...current, y: Math.min(100, current.y + step) };
    if (event.key === '+' || event.key === '=') update = { ...current, width: Math.min(60, current.width + step) };
    if (event.key === '-') update = { ...current, width: Math.max(4, current.width - step) };
    if (event.key.toLowerCase() === 'p') {
      console.log(JSON.stringify({
        category,
        gender,
        pieces: sceneLayout.map(({ piece, configured: layout }) => ({
          slug: piece.slug,
          assembled: layout.assembled,
          exploded: {
            ...layout.exploded,
            ...debugPositions[piece.slug],
          },
          tag: layout.tag,
          line: layout.line,
        })),
      }, null, 2));
      event.preventDefault();
      return;
    }
    if (update) {
      const nextPosition = update;
      event.preventDefault();
      setDebugPositions((currentPositions) => ({ ...currentPositions, [slug]: nextPosition }));
    }
  };

  const activeText = exploded ? 'Click any piece for details.' : 'Scroll to take the set apart. Click a piece to see its price and cloth.';

  return (
    <section className={`category-scene-section${staticScene ? ' category-scene-static' : ''}`} ref={sectionRef}>
      <div className="category-scene-sticky">
        <div className="category-scene-copy">
          <p className="eyebrow">{category.toUpperCase()} / {gender.toUpperCase()}</p>
          <p>{activeText}</p>
        </div>
        <div className="category-scene-stage" aria-label={`${category} ${gender} uniform pieces`}>
          <svg className="scene-connector-wrap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {sceneLayout.map(({ piece, configured }) => (
              <path
                className="scene-connector"
                d={`M ${configured.line.x1} ${configured.line.y1} L ${configured.line.x2} ${configured.line.y2}`}
                key={piece.slug}
                pathLength={1}
              />
            ))}
          </svg>
          {sceneLayout.map(({ piece, configured }) => {
            const debugPosition = debugPositions[piece.slug];
            const point = staticScene || DEBUG_LAYOUT
              ? debugPosition ?? configured.exploded
              : configured.assembled;
            const rotation = 'rotation' in point ? point.rotation : configured.exploded.rotation;
            const label = `${piece.name}, Rs ${formatRupees(piece.price)}`;
            return (
              <Link
                aria-label={label}
                className={`scene-piece${debugSelected === piece.slug ? ' scene-piece-debug-selected' : ''}`}
                data-piece={piece.slug}
                href={itemHref(category, gender, piece.slug)}
                key={piece.slug}
                onClick={(event) => choosePiece(piece.slug, event)}
                onKeyDown={(event) => handleDebugKey(piece.slug, event)}
                style={{
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  width: `${point.width}%`,
                  ...(staticScene || DEBUG_LAYOUT
                        ? { transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(1.06)` }
                    : {}),
                }}
              >
                <PieceArtwork
                  fallbackImage={piece.fallbackImage}
                  image={piece.image}
                  name={piece.name}
                  sizes="(max-width: 700px) 42vw, 22vw"
                />
              </Link>
            );
          })}
          {sceneLayout.map(({ piece, configured }) => (
            <Link
              aria-label={`View ${piece.name}, Rs ${formatRupees(piece.price)}`}
              className="scene-tag"
              data-piece={piece.slug}
              href={itemHref(category, gender, piece.slug)}
              key={piece.slug}
              onClick={(event) => choosePiece(piece.slug, event)}
              style={{
                left: `${configured.tag.x}%`,
                top: `${configured.tag.y}%`,
                ...(staticScene || DEBUG_LAYOUT ? { opacity: 1, visibility: 'visible' } : {}),
              }}
            >
              <span className="scene-tag-name">{piece.name}</span>
              <span className="scene-tag-price">
                <span className="visually-hidden">Rs {formatRupees(piece.price)}</span>
                <span>Rs </span>
                <Odometer active={tagsActive || staticScene || DEBUG_LAYOUT} value={piece.price} />
              </span>
              <span className="scene-tag-view">View <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
        <div className="category-scene-mobile-grid">
          {sceneLayout.map(({ piece }) => (
            <Link
              aria-label={`${piece.name}, Rs ${formatRupees(piece.price)}`}
              className="scene-mobile-piece"
              href={itemHref(category, gender, piece.slug)}
              key={piece.slug}
            >
              <PieceArtwork
                fallbackImage={piece.fallbackImage}
                image={piece.image}
                name={piece.name}
                sizes="42vw"
              />
              <span className="scene-tag-name">{piece.name}</span>
              <span className="scene-tag-price">
                <span>Rs </span><Odometer value={piece.price} />
              </span>
              <span className="scene-tag-view">View <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
