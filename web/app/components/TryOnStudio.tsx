'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { baseLook, pieceByKey, ranges, sheetCell, slots, tryOnCategories, type Look, type Piece } from '../../data/tryon';
import { loadCompositor, sweep } from '../lib/tryon-compositor';
import './tryon.css';

const tabs = ['All', 'Tops', 'Bottoms', 'Shoes', 'Accessories'];
const money = (value: number) => `NPR ${Math.round(value).toLocaleString('en-NP')}`;

function Count({ value, duration, currency = false }: { value: number; duration: number; currency?: boolean }) {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = current.current;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(1, (now - start) / duration);
      current.current = from + (value - from) * (1 - (1 - step) ** 3);
      setDisplay(current.current);
      if (step < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  const shown = display === value || (typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) ? value : display;
  return currency ? money(shown) : `${Math.round(shown)}%`;
}

export default function TryOnStudio({ assets }: { assets: Record<string, string[]> }) {
  const [sector, setSector] = useState(0);
  const category = tryOnCategories[sector];
  const [look, setLook] = useState<Look>(baseLook);
  const current = useRef<Look>(baseLook);
  const history = useRef<Look[]>([]);
  const [tab, setTab] = useState(0);
  const [range, setRange] = useState('');
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState<string[]>([]);
  const [view, setView] = useState('Explore');
  const [size, setSize] = useState('M');
  const [ar, setAr] = useState(false);
  const [reference, setReference] = useState('');
  const [toast, setToast] = useState('');
  const [highlight, setHighlight] = useState('');
  const [media, setMedia] = useState<{ width: number; height: number; sheet: boolean; fallback: boolean }>();
  const engine = useRef<Awaited<ReturnType<typeof loadCompositor>> | null>(null);
  const old = useRef<HTMLCanvasElement>(null);
  const next = useRef<HTMLCanvasElement>(null);
  const glint = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLElement>(null);
  const cancel = useRef<() => void>(undefined);
  const messageTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stylistTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stylistRun = useRef(0);
  const pending = useRef(Promise.resolve());
  const drag = useRef<{ x: number; angle: number; id: number } | null>(null);
  const angle = useRef(0);
  const spring = useRef(0);

  function stopStylist() {
    clearTimeout(stylistTimer.current);
    stylistRun.current++;
  }

  useEffect(() => {
    let active = true;
    void loadCompositor(category, assets[category.id] ?? []).then((compositor) => {
      if (!active || !old.current) return;
      engine.current = compositor;
      compositor.draw(old.current, baseLook);
      setMedia(compositor);
    });
    return () => {
      active = false;
      engine.current = null;
      pending.current = Promise.resolve();
      cancel.current?.();
      cancelAnimationFrame(spring.current);
      clearTimeout(messageTimer.current);
      stopStylist();
    };
  }, [category, assets]);

  function notify(text: string) {
    clearTimeout(messageTimer.current);
    setToast(text);
    messageTimer.current = setTimeout(() => setToast(''), 1800);
  }

  function enqueue(resolve: () => { piece: Piece; undoTo?: Look } | undefined, stylist?: number) {
    const compositor = engine.current;
    if (!compositor) return Promise.resolve();
    const isCurrent = () => compositor === engine.current && (stylist === undefined || stylist === stylistRun.current);
    const request = pending.current.then(async () => {
      if (!isCurrent()) return;
      const change = resolve();
      if (!change) return;
      const { piece, undoTo } = change;
      setReference('');
      setTab(slots.indexOf(piece.slot) + 1);
      const available = await compositor.prepare(piece.key, piece.slot);
      if (!isCurrent() || !old.current || !next.current || !glint.current) return;
      if (!available) {
        if (stylist === undefined) notify('Photo for this piece is not uploaded yet');
        return;
      }
      const previous = current.current;
      const updated = undoTo ?? { ...previous, [piece.slot]: piece.key };
      if (updated[piece.slot] === previous[piece.slot]) return;
      if (undoTo) history.current.pop();
      else history.current = [...history.current.slice(-19), previous];

      current.current = updated;
      setLook(updated);
      cancel.current?.();
      const canvas = old.current;
      compositor.draw(canvas, previous);
      compositor.draw(next.current, updated);
      if (stylist === undefined) notify(`Trying on · ${piece.name}`);
      cancel.current = sweep(canvas, next.current, glint.current, piece.slot, () => compositor.draw(canvas, updated));
    });
    pending.current = request.catch(() => {
      if (isCurrent()) notify('This photo could not be displayed');
    });
    return pending.current;
  }

  function selectSector(index: number) {
    if (sector === index) return;
    stopStylist();
    clearTimeout(messageTimer.current);
    pending.current = Promise.resolve();
    engine.current = null;
    cancel.current?.();
    if (old.current) old.current.width = old.current.width;
    current.current = baseLook;
    history.current = [];
    setLook(baseLook); setTab(0); setSearch(''); setRange(''); setView('Explore');
    setToast(''); setMedia(undefined); setHighlight(''); setReference(''); setSector(index);
  }

  function cycle(slot: keyof Look) {
    stopStylist();
    void enqueue(() => {
      const key = current.current[slot];
      const nextKey = `${key[0]}${(Number(key[1]) % 3) + 1}` as Piece['key'];
      return { piece: pieceByKey(category, nextKey) };
    });
  }

  function undo() {
    stopStylist();
    void enqueue(() => {
      const previous = history.current.at(-1);
      const changed = previous && slots.find((slot) => previous[slot] !== current.current[slot]);
      if (previous && changed) return { piece: pieceByKey(category, previous[changed]), undoTo: previous };
    });
  }

  function styleLook() {
    stopStylist();
    const selection = category.looks[Math.floor(Math.random() * category.looks.length)];
    notify(`AI stylist · ${selection.name}`);
    const run = stylistRun.current;
    async function apply(index: number) {
      const started = performance.now();
      await enqueue(() => ({ piece: pieceByKey(category, selection.keys[index]) }), run);
      if (run === stylistRun.current && index + 1 < selection.keys.length) {
        stylistTimer.current = setTimeout(() => void apply(index + 1), Math.max(0, 520 - (performance.now() - started)));
      }
    }
    void apply(0);
  }

  function rotate(value: number) {
    angle.current = value;
    stage.current?.style.setProperty('--rotation', `${value}deg`);
  }

  function release() {
    if (!drag.current) return;
    drag.current = null;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return rotate(0);
    spring.current = requestAnimationFrame(function settle() {
      rotate(Math.abs(angle.current) < .12 ? 0 : angle.current * .92);
      if (angle.current) spring.current = requestAnimationFrame(settle);
    });
  }

  const worn = slots.map((slot) => pieceByKey(category, look[slot]));
  const total = worn.reduce((sum, piece) => sum + piece.price, 0);
  const savedKey = (piece: Piece) => `${category.id}/${piece.key}`;
  const shown = category.pieces.filter((piece) =>
    (!tab || piece.slot === slots[tab - 1]) && (!range || piece.range === range) &&
    (view !== 'Saved' || saved.includes(savedKey(piece))) &&
    `${piece.name} ${piece.range} ${piece.tags.join(' ')}`.toLowerCase().includes(search.trim().toLowerCase()));
  const recommendations = category.pieces.filter((piece) => look[piece.slot] !== piece.key)
    .sort((a, b) => Number(b.tags.includes(worn[0].tags[0])) - Number(a.tags.includes(worn[0].tags[0]))).slice(0, 3);
  const tryPiece = (piece: Piece) => { stopStylist(); void enqueue(() => ({ piece })); };
  const categoryAssets = assets[category.id] ?? [];
  const referencePhotos = categoryAssets.filter((file) => /^reference-\d+\.webp$/.test(file));
  const photoUrl = (file: string) => `/tryon/${category.id}/${file}`;
  const thumb = (piece: Piece) => {
    const { row, column } = sheetCell(piece.key);
    return <span aria-hidden="true" className="try-thumb" style={media?.sheet ? {
      backgroundImage: `url(/tryon/${category.id}/sheet.webp)`, backgroundPosition: `${column * 50}% ${row / 3 * 100}%`,
    } : undefined}>{!media?.sheet && ['♧', '◫', '◇', '✦'][row]}</span>;
  };
  const scores = [
    { label: 'Fits your size', value: 100, tip: `Selected size ${size}. Confirm measurements when ordering.` },
    { label: 'Matches your dress code', value: Math.min(99, 56 + 9 * Math.max(...worn.map((piece) => piece.tags.length))), tip: 'Estimate based on the style tags of the worn pieces.' },
    { label: 'Comfort for the school day', value: Math.min(99, 78 + 5 * worn.filter((piece) => ['active', 'essential'].includes(piece.range)).length + (look.shoes === 's1' ? 0 : 2)), tip: 'Estimate based on everyday pieces and footwear.' },
  ];

  return <main className="try-page">
    <section className="try-shop" aria-label="Uniform catalog">
      <header><h1>Build your look</h1><span>{category.name}</span></header>
      <div className="try-panel try-catalog">
        <div className="try-sectors">{tryOnCategories.map((item, index) =>
          <button key={item.id} aria-pressed={index === sector} onClick={() => selectSector(index)}>{item.name}</button>)}</div>
        <input type="search" aria-label="Search pieces" placeholder="Search for pieces, ranges or styles..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="try-tabs" style={{ '--tab': tab } as CSSProperties}>{tabs.map((label, index) =>
          <button key={label} aria-pressed={index === tab} onClick={() => setTab(index)}>{label}</button>)}</div>
        <div className="try-scroll">
          <h2>Shop by Range</h2>
          <div className="try-ranges">{ranges.map((item) => {
            const count = category.pieces.filter((piece) => piece.range === item).length;
            return <button key={item} aria-pressed={range === item} onClick={() => setRange(range === item ? '' : item)}>
              <strong>{item === 'heritage' ? 'Heritage' : item.toUpperCase()}</strong><small>{count} {count === 1 ? 'piece' : 'pieces'}</small>
            </button>;
          })}</div>
          <div className="try-heading"><h2>{view === 'Saved' ? 'Saved pieces' : range ? `${range} range` : 'Popular in your style'}</h2><span>{shown.length} items</span></div>
          <div className="try-products" key={`${sector}/${tab}/${range}/${view}/${search}`}>{shown.map((piece, index) => {
            const wearing = look[piece.slot] === piece.key;
            const favorite = saved.includes(savedKey(piece));
            return <article key={piece.key} style={{ animationDelay: `${index * 35}ms` }}>
              <button onClick={() => tryPiece(piece)} className="try-card" aria-pressed={wearing}>
                <span className="try-card-image">{thumb(piece)}{wearing && <small>WEARING</small>}<span className="try-chip">Try on</span></span>
                <span className="try-range-label">{piece.range}</span><span>{piece.name}</span><strong>{money(piece.price)}</strong>
              </button>
              <button className="try-heart" aria-label={`Save ${piece.name}`} aria-pressed={favorite} onClick={() => setSaved((items) =>
                favorite ? items.filter((key) => key !== savedKey(piece)) : [...items, savedKey(piece)])}>{favorite ? '♥' : '♡'}</button>
            </article>;
          })}</div>
          {!shown.length && <p>No pieces match these filters.</p>}
        </div>
        <nav className="try-bottom" aria-label="Studio views">{['Home', 'Explore', 'Outfits', 'Saved', 'Profile'].map((item, index) =>
          <button key={item} aria-pressed={item === view} onClick={() => {
            setView(item);
            if (item === 'Home' || item === 'Explore' || item === 'Saved') { setSearch(''); setRange(''); setTab(0); }
            if (item === 'Outfits') styleLook();
            if (item === 'Profile') document.getElementById('try-size')?.focus();
          }}><span aria-hidden="true">{['⌂', '◎', '✦', '♡', '♙'][index]}</span>{item}</button>)}</nav>
      </div>
    </section>
    <section ref={stage} className={`try-stage${ar ? ' try-ar' : ''}`} aria-label="Uniform model">
      <div className="try-mode"><button aria-pressed={!ar} onClick={() => setAr(false)}>3D</button><button aria-pressed={ar} onClick={() => setAr(true)}>AR</button></div>
      {ar && <div className="try-scan" aria-hidden="true"><span>AR preview</span></div>}
      <div className="try-rail">
        <button title="Undo" aria-label="Undo" disabled={!history.current.length} onClick={undo}>↶</button>
        <button title="Body and size" aria-label="Body and size" onClick={() => document.getElementById('try-size')?.focus()}>♙</button>
        {slots.map((slot, index) => <button key={slot} title={tabs[index + 1]} aria-label={`Cycle ${tabs[index + 1]}`} onClick={() => cycle(slot)}>{['♧', '◫', '◇', '✧'][index]}</button>)}
        <button title="AI stylist" aria-label="AI stylist" onClick={styleLook}>✦</button>
      </div>
      <div className="try-strip">{worn.map((piece) => <button key={piece.slot} aria-label={`Cycle ${piece.slot}`}
        data-highlight={highlight === piece.slot} onPointerEnter={() => setHighlight(piece.slot)} onPointerLeave={() => setHighlight('')}
        onFocus={() => setHighlight(piece.slot)} onBlur={() => setHighlight('')} onClick={() => cycle(piece.slot)}>{thumb(piece)}</button>)}</div>
      {!ar && !reference && <div className="try-platform"><span>360°</span></div>}
      {reference && <figure className="try-reference">
        <img src={photoUrl(reference)} alt={`${category.name} alternate outfit ${referencePhotos.indexOf(reference) + 1}`} />
        <button onClick={() => setReference('')}>Back to my look</button>
      </figure>}
      <div hidden={Boolean(reference)} className="try-figure" style={{ aspectRatio: media ? `${media.width}/${media.height}` : '1000/1506' }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          cancelAnimationFrame(spring.current);
          drag.current = { x: event.clientX, angle: angle.current, id: event.pointerId };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current?.id === event.pointerId) rotate(Math.max(-34, Math.min(34, drag.current.angle + (event.clientX - drag.current.x) * .22)));
        }}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        <div className="try-spin" role="img" aria-label={`${category.name} uniform model`}>
          <canvas ref={old} /><canvas ref={next} className="try-new-canvas" /><span ref={glint} className="try-glint" hidden />
        </div>
      </div>
      {media?.fallback && <p className="try-notice">Reference model shown. Try-on photos are unavailable for this range.</p>}
      {media && !media.fallback && categoryAssets.filter((file) => /^[tbse][23]\.webp$/.test(file)).length < 8 &&
        <p className="try-notice">Model photo available. Some garment options are waiting for photos.</p>}
    </section>
    <aside className="try-look" aria-label="Your outfit">
      <section className="try-panel try-summary">
        <div className="try-heading"><h2>YOUR LOOK</h2><strong className="try-total"><Count value={total} duration={600} currency /></strong></div>
        {worn.map((piece) => <button className="try-row" key={piece.slot} data-highlight={highlight === piece.slot}
          onPointerEnter={() => setHighlight(piece.slot)} onPointerLeave={() => setHighlight('')}
          onFocus={() => setHighlight(piece.slot)} onBlur={() => setHighlight('')} onClick={() => cycle(piece.slot)}>
          {thumb(piece)}<span><small className="try-range-label">{piece.range}</small>{piece.name}<strong>{money(piece.price)}</strong></span><span aria-hidden="true">›</span>
        </button>)}
        <label className="try-size">Size <select id="try-size" value={size} onChange={(event) => setSize(event.target.value)}>
          {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((option) => <option key={option}>{option}</option>)}</select></label>
        <h2>STYLE &amp; FIT</h2>
        {scores.map((score) => <div className="try-score" key={score.label}>
          <button aria-describedby={`try-tip-${score.value}-${score.label.length}`}><span aria-hidden="true">✓</span> {score.label}</button>
          <Count value={score.value} duration={700} />
          <span className="try-tooltip" role="tooltip" id={`try-tip-${score.value}-${score.label.length}`}>{score.tip}</span>
        </div>)}
        <Link className="try-request" href="/contact" onClick={(event) => {
          try {
            localStorage.setItem('uniform-world-tryon-look', JSON.stringify({ category: category.id, look, size, total }));
          } catch {
            event.preventDefault();
            notify('This browser could not save your look');
          }
        }}>Request this look</Link>
      </section>
      <section className="try-panel try-recommended"><h2>Recommended for you</h2><div>{recommendations.map((piece) =>
        <button key={piece.key} onClick={() => tryPiece(piece)}>{thumb(piece)}<span>{piece.name}</span><small>{money(piece.price)}</small></button>)}</div></section>
      {referencePhotos.length > 0 && <section className="try-panel try-recommended">
        <h2>More outfit photos</h2>
        <div>{referencePhotos.map((file, index) => <button className="try-reference-thumb" key={file}
          aria-label={`Preview outfit photo ${index + 1}`} aria-pressed={reference === file} onClick={() => {
            stopStylist();
            setReference(reference === file ? '' : file);
            if (matchMedia('(max-width: 959px)').matches) stage.current?.scrollIntoView({ block: 'start' });
          }}>
          <img src={photoUrl(file)} alt="" loading="lazy" />
        </button>)}</div>
      </section>}
    </aside>
    <div className="try-toast" role="status">{toast}</div>
  </main>;
}
