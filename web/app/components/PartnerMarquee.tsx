'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { homeContent } from '../../data/home';

type Logo = {
  name: string;
  file: string;
  available: boolean;
};

function InstitutionCount() {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) throw new Error('Institution count element is missing.');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setCount(homeContent.partners.count);
      return;
    }

    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 1100;
      const update = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        setCount(Math.round(homeContent.partners.count * (1 - (1 - progress) ** 4)));
        if (progress < 1) frame = requestAnimationFrame(update);
      };
      frame = requestAnimationFrame(update);
    }, { threshold: 0.5 });
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={ref} aria-label={`${homeContent.partners.count} plus`}>{count}+</span>;
}

function LogoGroup({ logos, group }: { logos: Logo[]; group: string }) {
  return (
    <div className="logo-marquee-group">
      {logos.map((logo) => (
        <span className="home-logo-cell" key={`${group}-${logo.name}`}>
          {logo.available ? (
            <Image src={logo.file} alt="" width={180} height={72} />
          ) : (
            <span>{logo.name}</span>
          )}
        </span>
      ))}
    </div>
  );
}

export default function PartnerMarquee({ logos }: { logos: Logo[] }) {
  return (
    <section className="home-partners" aria-labelledby="home-partners-heading">
      <div className="home-partners-heading">
        <p className="eyebrow" id="home-partners-heading">{homeContent.partners.label}</p>
        <p className="home-partners-count">
          <InstitutionCount /> <span>{homeContent.partners.countLabel}</span>
        </p>
      </div>
      <div className="home-logo-marquee" aria-hidden="true">
        {[0, 1].map((row) => (
          <div className={`logo-marquee-track${row === 1 ? ' logo-marquee-track-reverse' : ''}`} key={row}>
            <LogoGroup logos={logos} group={`${row}-a`} />
            <LogoGroup logos={logos} group={`${row}-b`} />
          </div>
        ))}
      </div>
      <ul className="visually-hidden" aria-label="Institutions we have worked with">
        {logos.map((logo) => <li key={logo.name}>{logo.name}</li>)}
      </ul>
    </section>
  );
}
