'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { garmentColor, money, sizes, type CatalogCategorySlug, type CatalogGender } from '../../data/shop';
import { studioOutfits } from '../../data/studio-outfits';
import { addToCart } from '../lib/cart-client';
import styles from './UniformLookStudio.module.css';

const sectors = [['school', 'School'], ['college', 'College'], ['hospital', 'Hospital']] as const;
const wrap = (value: number, count: number) => ((value % count) + count) % count;
const nearest = (offset: number, count: number) => wrap(offset + count / 2, count) - count / 2;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

type Gesture = { id: number; x: number; y: number; lastX: number; time: number; origin: number; velocity: number; horizontal: boolean };

export default function UniformLookStudio({
  mode = 'roles', category, atelier = false,
}: {
  mode?: 'roles' | 'categories';
  category?: CatalogCategorySlug;
  atelier?: boolean;
}) {
  const router = useRouter();
  const [sector, setSector] = useState<CatalogCategorySlug>(category ?? 'school');
  const [gender, setGender] = useState<CatalogGender>('men');
  const [selected, setSelected] = useState(0);
  const [size, setSize] = useState<(typeof sizes)[number]>('M');
  const [status, setStatus] = useState('');
  const [dragging, setDragging] = useState(false);
  const [previous, setPrevious] = useState('');
  const root = useRef<HTMLElement>(null);
  const arc = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const position = useRef(0);
  const destination = useRef(0);
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const reduced = useRef(false);
  const displayed = useRef('');
  const outfits = studioOutfits[sector][gender];
  const count = outfits.length * Math.ceil(10 / outfits.length);
  const active = wrap(selected, count);
  const outfit = outfits[active % outfits.length];
  const total = outfit.pieces.reduce((sum, product) => sum + product.price, 0);
  const sectorName = sectors.find(([slug]) => slug === sector)![1];

  function paint() {
    const rail = arc.current;
    if (!rail) return;
    const spacing = 2 * Math.PI / count;
    const gap = Math.min(122, Math.max(48, rail.clientWidth * .153));
    const radius = gap / Math.sin(spacing);
    Array.from(rail.children).forEach((element, index) => {
      const card = element as HTMLElement;
      const offset = nearest(index - position.current, count);
      const angle = offset * spacing;
      const depth = radius * (Math.cos(angle) - 1);
      const x = radius * Math.sin(angle);
      const visible = Math.abs(angle) < Math.PI * .49;
      card.style.transform = `translate3d(${x}px,${-depth * .22}px,${depth}px) rotateY(${-angle}rad)`;
      card.style.opacity = visible ? String(Math.max(.23, 1 - Math.abs(offset) * .23)) : '0';
      card.style.visibility = visible ? 'visible' : 'hidden';
      card.style.zIndex = String(Math.round(100 + depth));
    });
  }

  useLayoutEffect(() => {
    cancelAnimationFrame(frame.current);
    position.current = 0;
    destination.current = 0;
    gesture.current = null;
    paint();
    const rail = arc.current;
    if (!rail) return;
    const observer = new ResizeObserver(paint);
    observer.observe(rail);
    return () => {
      cancelAnimationFrame(frame.current);
      observer.disconnect();
    };
  // The arc is reset only when the outfit group changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sector, gender]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { reduced.current = media.matches; };
    sync();
    media.addEventListener('change', sync);
    for (const group of Object.values(studioOutfits)) {
      for (const looks of Object.values(group)) {
        for (const model of looks) {
          const image = new Image();
          image.src = model.image;
        }
      }
    }
    return () => media.removeEventListener('change', sync);
  }, []);

  useLayoutEffect(() => {
    const prior = displayed.current !== outfit.image && !reduced.current ? displayed.current : '';
    setPrevious(prior);
    displayed.current = outfit.image;
    if (!prior) return;
    const cleanup = window.setTimeout(() => setPrevious(''), 600);
    return () => window.clearTimeout(cleanup);
  }, [outfit.image]);

  function settle(target: number) {
    cancelAnimationFrame(frame.current);
    destination.current = target;
    setSelected(wrap(target, count));
    setStatus('');
    if (reduced.current) {
      position.current = wrap(target, count);
      destination.current = position.current;
      paint();
      return;
    }
    const start = performance.now();
    const origin = position.current;
    const distance = target - origin;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 480);
      position.current = origin + distance * (1 - (1 - progress) ** 3);
      if (progress === 1) {
        position.current = wrap(target, count);
        destination.current = position.current;
      }
      paint();
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    const rail = arc.current;
    if (!rail) return;
    let totalDelta = 0;
    let last = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - last > 180) totalDelta = 0;
      last = now;
      totalDelta += event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1);
      if (Math.abs(totalDelta) >= 42) {
        settle(Math.round(destination.current) + Math.sign(totalDelta));
        totalDelta = 0;
      }
    };
    rail.addEventListener('wheel', wheel, { passive: false });
    return () => rail.removeEventListener('wheel', wheel);
  // The wheel handler uses the current arc count and group.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sector, gender]);

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const input = gesture.current;
    if (!input || input.id !== event.pointerId) return;
    const dx = event.clientX - input.x;
    const dy = event.clientY - input.y;
    if (!input.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        gesture.current = null;
        return;
      }
      input.horizontal = true;
      input.origin = position.current;
      cancelAnimationFrame(frame.current);
      event.currentTarget.setPointerCapture(event.pointerId);
      suppressClick.current = true;
      setDragging(true);
    }
    const now = performance.now();
    input.velocity = (event.clientX - input.lastX) / Math.max(12, now - input.time);
    input.lastX = event.clientX;
    input.time = now;
    const step = Math.max(42, event.currentTarget.clientWidth * .14);
    position.current = input.origin - dx / step;
    paint();
  }

  function endPointer(event: PointerEvent<HTMLDivElement>) {
    const input = gesture.current;
    if (!input || input.id !== event.pointerId) return;
    gesture.current = null;
    if (!input.horizontal) return;
    setDragging(false);
    const velocity = event.type === 'pointerup' && performance.now() - input.time < 90 ? input.velocity : 0;
    settle(Math.round(position.current - clamp(velocity * 1.35, 3)));
  }

  function changeGroup(nextSector: CatalogCategorySlug, nextGender: CatalogGender) {
    setSelected(0);
    setSector(nextSector);
    setGender(nextGender);
    setDragging(false);
    setStatus('');
    if (mode === 'categories' && nextSector !== sector) router.push(`/categories/${nextSector}`, { scroll: false });
  }

  return (
    <section id="uniform-studio" className={`${styles.studio}${atelier ? ` ${styles.embedded}` : ''}`}
      ref={root} tabIndex={0} aria-labelledby="uniform-studio-title" data-studio-cursor
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.target !== event.currentTarget && !(event.target instanceof Node && arc.current?.contains(event.target))) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          const target = Math.round(destination.current) + (event.key === 'ArrowLeft' ? -1 : 1);
          settle(target);
          if (event.target !== event.currentTarget) event.currentTarget.focus({ preventScroll: true });
        }
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        cursor.current?.style.setProperty('transform', `translate3d(${event.clientX - bounds.left}px,${event.clientY - bounds.top}px,0)`);
        event.currentTarget.dataset.cursorActive = 'true';
      }}
      onPointerLeave={(event) => { delete event.currentTarget.dataset.cursorActive; }}
      onKeyDownCapture={() => { if (root.current) delete root.current.dataset.cursorActive; }}>
      <header className={styles.header}>
        <h2 id="uniform-studio-title">See the uniform on.</h2>
        <div className={styles.tabs} role="group" aria-label="Uniform category">
          {sectors.map(([slug, label]) => <button key={slug} type="button" aria-pressed={sector === slug}
            onClick={() => { if (sector !== slug) changeGroup(slug, gender); }}>{label}</button>)}
        </div>
      </header>

      <div className={styles.fit} role="group" aria-label="Model fit">
        {(['men', 'women'] as const).map((value) => (
          <button key={value} type="button" aria-pressed={gender === value}
            onClick={() => { if (gender !== value) changeGroup(sector, value); }}>
            {sector === 'school' ? (value === 'men' ? 'Boy' : 'Girl') : (value === 'men' ? 'Men' : 'Women')}
          </button>
        ))}
      </div>

      <div className={styles.scene}>
        <span className={styles.ghost} aria-hidden="true">{sectorName}</span>
        <div className={styles.model}>
          {previous && <img key="previous-model" className={styles.previous} src={previous} width={300} height={400} alt="" draggable={false} />}
          <img className={styles.current} key={outfit.image} src={outfit.image} width={300} height={400}
            alt={outfit.name} draggable={false} data-scan={Boolean(previous)}
            onAnimationEnd={() => setPrevious('')} />
          {previous && <span key={`scan-${outfit.image}`} className={styles.scan} aria-hidden="true" />}
        </div>
      </div>

      <aside className={styles.buy} aria-label="Shop this outfit">
        <div className={styles.rolling} key={outfit.image}>
          <h3>{outfit.name}</h3><p>{money(total)}</p>
        </div>
        <ul className={styles.pieces}>
          {outfit.pieces.map((piece) => <li key={piece.id}>
            <Link href={`/categories/${piece.id}`}>{piece.name}</Link><span>{money(piece.price)}</span>
          </li>)}
        </ul>
        <div className={styles.sizes} role="group" aria-label="Set size">
          {sizes.map((value) => <button key={value} type="button" aria-pressed={size === value} onClick={() => setSize(value)}>{value}</button>)}
        </div>
        <button type="button" className={styles.order} onClick={() => {
          addToCart(outfit.pieces.map((piece) => ({ id: piece.id, size, color: garmentColor(piece), quantity: 1 })));
          setStatus(`${outfit.name}, size ${size}, added to cart.`);
        }}>Add set to cart</button>
        {status && <div className={styles.status} role="status">{status} <Link href="/cart">View cart</Link></div>}
      </aside>

      <div className={styles.carousel} data-dragging={dragging}>
        <button className={styles.arrow} type="button" aria-label="Previous outfit" onClick={() => settle(Math.round(destination.current) - 1)}>‹</button>
        <div className={styles.arc} ref={arc} aria-label="Outfits" data-lenis-prevent-horizontal
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            suppressClick.current = false;
            gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, time: performance.now(), origin: position.current, velocity: 0, horizontal: false };
          }}
          onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer}
          onLostPointerCapture={(event) => { if (event.target === event.currentTarget) endPointer(event); }}
          onPointerLeave={() => { if (!gesture.current?.horizontal) gesture.current = null; }}>
          {Array.from({ length: count }, (_, index) => {
            const model = outfits[index % outfits.length];
            return <button className={styles.card} type="button" key={index} aria-label={model.name}
              aria-pressed={index === active} tabIndex={index === active ? 0 : -1}
              onClick={(event) => {
                if (suppressClick.current && event.detail > 0) { suppressClick.current = false; return; }
                settle(Math.round(position.current + nearest(index - position.current, count)));
              }}>
              <img src={model.image} alt="" width={75} height={100} draggable={false} />
            </button>;
          })}
        </div>
        <button className={styles.arrow} type="button" aria-label="Next outfit" onClick={() => settle(Math.round(destination.current) + 1)}>›</button>
      </div>
      <span className={styles.cursor} ref={cursor} aria-hidden="true"><i /></span>
    </section>
  );
}
