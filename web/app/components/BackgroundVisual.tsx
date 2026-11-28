'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type Props = {
  imageAvailable: boolean;
};

export default function BackgroundVisual({ imageAvailable }: Props) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const glow = document.querySelector<HTMLElement>('.background-glow-scroll');
    if (!glow) throw new Error('Background glow layer is missing.');

    const animation = gsap.to(glow, {
      opacity: 0.12,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: '+=100vh',
        scrub: true,
      },
    });

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, []);

  return (
    <div className="site-background" aria-hidden="true">
      {imageAvailable && <div className="site-background-photo" />}
      <div className="site-background-overlay" />
      <div className="background-glow-scroll">
        <div className="background-glow-breath" />
      </div>
      <div className="site-background-grain" />
    </div>
  );
}
