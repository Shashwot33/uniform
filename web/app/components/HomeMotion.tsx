'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

export default function HomeMotion() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>('.atelier-home');
    if (!home) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const splits = [...home.querySelectorAll<HTMLElement>('[data-reveal-heading]')].map((element) => SplitText.create(element, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit(self) {
          const hero = element.id === 'home-hero-title';
          return gsap.from(self.lines, {
            yPercent: 110, stagger: .09, duration: 1.1, ease: 'expo.out',
            delay: hero && document.documentElement.classList.contains('atelier-loading') ? .45 : 0,
            scrollTrigger: hero ? undefined : { trigger: element, start: 'top 85%', once: true },
          });
        },
      }));
      gsap.utils.toArray<HTMLElement>('[data-reveal], [data-reveal-image]', home).forEach((element, index) => {
        const image = element.hasAttribute('data-reveal-image');
        const hero = Boolean(element.closest('.atelier-hero'));
        gsap.from(element, {
          ...(image ? { clipPath: 'inset(100% 0 0)' } : { y: 24, opacity: 0 }),
          duration: 1.2, delay: hero ? .25 + index * .04 : 0, ease: 'expo.out',
          scrollTrigger: hero ? undefined : { trigger: element, start: 'top 90%', once: true },
        });
        const child = image && element.querySelector('img');
        if (child) gsap.from(child, { scale: 1.25, duration: 1.8, ease: 'expo.out',
          scrollTrigger: { trigger: element, start: 'top 90%', once: true } });
      });
      const background = document.querySelector('.atelier-background');
      if (background) home.querySelectorAll<HTMLElement>('[data-warmth]').forEach((section) => {
        const warmth = () => gsap.to(background, { '--bg-warmth': section.dataset.warmth, duration: 1.2, overwrite: true });
        ScrollTrigger.create({ trigger: section, start: 'top 59%', end: 'bottom 59%', onEnter: warmth, onEnterBack: warmth });
      });
      home.querySelectorAll<SVGPathElement>('.atelier-bow [data-thread], .atelier-craft-thread [data-thread]').forEach((path) => {
        gsap.from(path, { strokeDashoffset: 1, duration: 1.8, scrollTrigger: { trigger: path, start: 'top 90%', once: true } });
      });
      return () => splits.forEach((split) => split.revert());
    });
    media.add('(min-width: 1025px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const hero = home.querySelector<HTMLElement>('.atelier-hero')!;
      const stage = hero.querySelector<HTMLElement>('.atelier-hero-stage')!;
      const pieces = gsap.utils.toArray<HTMLElement>('.atelier-garment', stage);
      const tiltX = gsap.quickTo(stage, 'rotationY', { duration: 1, ease: 'power3' });
      const tiltY = gsap.quickTo(stage, 'rotationX', { duration: 1, ease: 'power3' });
      const float = pieces.map((piece) => gsap.quickTo(piece.firstElementChild, 'x', { duration: 1, ease: 'power3' }));
      const tilt = (event: PointerEvent) => {
        const x = event.clientX / innerWidth - .5;
        tiltX(x * 12);
        tiltY((.5 - event.clientY / innerHeight) * 12);
        float.forEach((move, index) => move(x * (index + 1) * 5));
      };
      const reset = () => { tiltX(0); tiltY(0); float.forEach((move) => move(0)); };
      hero.addEventListener('pointermove', tilt);
      hero.addEventListener('pointerleave', reset);
      const heroScroll = gsap.timeline({ scrollTrigger: {
        trigger: hero, start: 'top top', end: '+=220%', pin: true, scrub: .85, anticipatePin: 1,
      } });
      heroScroll.fromTo(stage.querySelector('[data-thread]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .85 }, 0)
        .to(pieces, {
          xPercent: (index) => [-44, 21, 54, -48, 23, 55][index],
          yPercent: (index) => [-30, -48, -24, 25, 37, 29][index],
          rotation: (index) => [-18, 13, 18, -12, 8, 22][index],
          scale: 1.12, opacity: 1, duration: .85,
        }, 0)
        .to(stage, { opacity: 0, clipPath: 'ellipse(90% 0% at 50% 0%)', duration: .23 }, .83);

      const viewport = home.querySelector<HTMLElement>('.atelier-process-window')!;
      const track = viewport.querySelector<HTMLElement>('.atelier-process-track')!;
      const travel = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      gsap.timeline({ scrollTrigger: {
        trigger: viewport, start: 'top 12%', end: () => '+=' + travel(), pin: true, scrub: .7, invalidateOnRefresh: true,
      } })
        .to(track, { x: () => -travel(), ease: 'none' }, 0)
        .fromTo(track.querySelector('[data-thread]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' }, 0)
        .fromTo(track.querySelector('[data-process-bead]'), { attr: { cx: 0 } }, { attr: { cx: 1200 }, ease: 'none' }, 0);

      const photos = [...home.querySelectorAll<HTMLElement>('.atelier-category')];
      const cleanup = photos.map((row) => {
        const preview = row.querySelector('.atelier-category-image');
        const follow = gsap.quickTo(preview, 'x', { duration: .7, ease: 'power3' });
        const move = (event: PointerEvent) => follow((event.clientX / innerWidth - .5) * 170);
        row.addEventListener('pointermove', move);
        return () => row.removeEventListener('pointermove', move);
      });
      home.querySelectorAll('.atelier-craft-photo img').forEach((image) => gsap.to(image, {
        yPercent: 8, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      }));
      const claims = [...home.querySelectorAll<HTMLElement>('[data-craft-claim]')];
      home.querySelectorAll<HTMLElement>('[data-craft-step]').forEach((step, index) => {
        const update = () => claims.forEach((claim, claimIndex) => { claim.dataset.active = String(claimIndex === index); });
        ScrollTrigger.create({ trigger: step, start: 'top 55%', end: 'bottom 55%', onEnter: update, onEnterBack: update });
        gsap.fromTo(step.querySelector('.atelier-craft-photo'), { opacity: .48 }, {
          opacity: 1, ease: 'none', scrollTrigger: { trigger: step, start: 'top 95%', end: 'top 48%', scrub: true },
        });
      });

      const tracks = [...home.querySelectorAll<HTMLElement>('.atelier-crest-track')];
      const loops = tracks.map((track) => gsap.fromTo(track,
        { xPercent: track.dataset.direction === '-1' ? 0 : -50 },
        { xPercent: track.dataset.direction === '-1' ? -50 : 0, ease: 'none', duration: 32, repeat: -1 }));
      const speed = (event: Event) => {
        const velocity = (event as CustomEvent<number>).detail;
        gsap.to(loops, { timeScale: 1 + Math.min(2, Math.abs(velocity) / 22), duration: .5, overwrite: 'auto' });
        gsap.to(tracks, { skewX: gsap.utils.clamp(-4, 4, velocity / 6), duration: .5, overwrite: 'auto' });
      };
      const pauseMarquee = (event: Event) => {
        const paused = (event as CustomEvent<boolean>).detail;
        loops.forEach((loop) => loop.paused(paused));
      };
      window.addEventListener('atelier-scroll', speed);
      window.addEventListener('atelier-marquee-pause', pauseMarquee);
      return () => {
        hero.removeEventListener('pointermove', tilt);
        hero.removeEventListener('pointerleave', reset);
        window.removeEventListener('atelier-scroll', speed);
        window.removeEventListener('atelier-marquee-pause', pauseMarquee);
        cleanup.forEach((remove) => remove());
      };
    });
    return () => {
      media.revert();
      document.querySelector<HTMLElement>('.atelier-background')?.style.removeProperty('--bg-warmth');
    };
  }, []);
  return null;
}
