'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function BackgroundVisual() {
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      if (!light.current) return;
      const x = gsap.quickTo(light.current, 'x', { duration: .8, ease: 'power3' });
      const y = gsap.quickTo(light.current, 'y', { duration: .8, ease: 'power3' });
      const move = (event: PointerEvent) => { x(event.clientX - 260); y(event.clientY - 260); };
      addEventListener('pointermove', move);
      return () => removeEventListener('pointermove', move);
    });
    return () => media.revert();
  }, []);

  return <div className="site-background atelier-background" aria-hidden="true">
    <div className="atelier-field atelier-field-plum" />
    <div className="atelier-field atelier-field-brass" />
    <svg className="atelier-weave" width="100%" height="100%">
      <defs><pattern id="atelier-twill" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M-2 2L2-2M0 6L6 0M4 8L8 4" stroke="currentColor" strokeWidth="1" />
      </pattern></defs><rect width="100%" height="100%" fill="url(#atelier-twill)" />
    </svg>
    <div className="atelier-spotlight" ref={light} />
    <div className="site-background-grain" />
    <div className="atelier-vignette" />
  </div>;
}
