'use client';

import { useEffect, useRef, useState } from 'react';
import { homeContent } from '../../data/home';
import Odometer from './Odometer';

export default function AtelierNumbers() {
  const band = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!band.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setActive(true);
      observer.disconnect();
    }, { threshold: .4 });
    observer.observe(band.current);
    return () => observer.disconnect();
  }, []);

  return <section ref={band} className="atelier-numbers atelier-section" data-active={active} data-warmth=".65" aria-labelledby="atelier-numbers-heading">
    <h2 className="eyebrow" id="atelier-numbers-heading">03 / Atelier figures <span>Sample figures</span></h2>
    <dl>{homeContent.stats.map(({ value, label }) => <div key={label}><dt>{label}</dt><dd>
      <span className="visually-hidden">{value.toLocaleString('en-NP')}</span><Odometer value={value} active={active} />
    </dd></div>)}</dl>
  </section>;
}
