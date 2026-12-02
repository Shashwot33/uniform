'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export default function ScrollManager() {
  useEffect(() => {
    const fineDesktop = window.matchMedia('(pointer: fine) and (min-width: 1025px)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fineDesktop || reducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ autoRaf: false, lerp: 0.075 });
    const updateScrollTrigger = () => {
      ScrollTrigger.update();
      window.dispatchEvent(new CustomEvent('atelier-scroll', { detail: lenis.velocity }));
    };
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', updateScrollTrigger);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', updateScrollTrigger);
      lenis.destroy();
    };
  }, []);

  return null;
}
