'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function AtelierChrome({ pathname }: { pathname: string }) {
  const router = useRouter();
  const [intro, setIntro] = useState(false);
  const introDeadline = useRef(0);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const routeDone = useRef<() => void>(undefined);

  useEffect(() => {
    routeDone.current?.();
  }, [pathname]);

  useEffect(() => {
    if (pathname !== '/' || !matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return;
    try {
      if (!introDeadline.current) {
        if (sessionStorage.getItem('uniform-world-intro')) return;
        sessionStorage.setItem('uniform-world-intro', '1');
        introDeadline.current = performance.now() + 1750;
      }
    } catch { return; }
    const remaining = introDeadline.current - performance.now();
    if (remaining <= 0) return;
    setIntro(true);
    document.documentElement.classList.add('atelier-loading');
    const hide = setTimeout(() => {
      setIntro(false);
      document.documentElement.classList.remove('atelier-loading');
    }, remaining);
    return () => {
      clearTimeout(hide);
      setIntro(false);
      document.documentElement.classList.remove('atelier-loading');
    };
  }, [pathname]);

  useEffect(() => {
    const progress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      thread.current?.style.setProperty('--progress', String(max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0));
    };
    addEventListener('scroll', progress, { passive: true });
    addEventListener('resize', progress);
    progress();
    const media = gsap.matchMedia();
    media.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const x = ring.current && gsap.quickTo(ring.current, 'x', { duration: .48, ease: 'power3' });
      const y = ring.current && gsap.quickTo(ring.current, 'y', { duration: .48, ease: 'power3' });
      let active: HTMLElement | null = null;
      const reset = () => {
        if (active) gsap.to(active, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.5)', overwrite: true });
        active = null;
        document.documentElement.classList.remove('atelier-pointer');
      };
      const pointer = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('[data-studio-cursor]')) {
          document.documentElement.classList.remove('atelier-pointer');
        } else if (pathname === '/' && ring.current && dot.current && !document.querySelector('[aria-expanded=true].mobile-menu-toggle')) {
          document.documentElement.classList.add('atelier-pointer');
          x?.(event.clientX); y?.(event.clientY);
          dot.current.style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
          const kind = target?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor;
          ring.current.dataset.kind = kind ?? (target?.closest('a,button') ? 'link' : '');
          ring.current.textContent = kind === 'view' ? 'View' : kind === 'drag' ? 'Drag' : '';
        }
        const button = target?.closest<HTMLElement>('.button-line,[data-magnetic]') ?? null;
        if (active && active !== button) gsap.to(active, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.5)', overwrite: true });
        active = button;
        if (active) {
          const box = active.getBoundingClientRect();
          const dx = event.clientX - box.left - box.width / 2;
          const dy = event.clientY - box.top - box.height / 2;
          const distance = Math.hypot(dx, dy);
          const influence = distance > 90 ? 0 : Math.min(.2, 12 / Math.max(1, distance));
          gsap.to(active, { x: dx * influence, y: dy * influence, duration: .45, overwrite: true });
        }
      };
      addEventListener('pointermove', pointer);
      document.addEventListener('pointerleave', reset);
      addEventListener('keydown', reset);
      gsap.registerPlugin(ScrollTrigger);
      const wordmark = document.querySelector('.footer-watermark');
      if (wordmark) {
        gsap.from(wordmark, { yPercent: 18, scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      }

      let transition = false;
      const navigate = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || transition) return;
        const link = event.target instanceof Element ? event.target.closest('a') : null;
        if (!link || !link.closest('.site-header,.site-footer,.atelier-home') || link.closest('#uniform-studio,.bulk-estimator')
          || link.hasAttribute('download') || link.target || !link.getAttribute('href')?.startsWith('/')) return;
        const url = new URL(link.href);
        if (url.origin !== location.origin || url.pathname === pathname || url.hash) return;
        event.preventDefault();
        event.stopPropagation();
        transition = true;
        const push = () => new Promise<void>((resolve) => {
          const done = () => { clearTimeout(timeout); routeDone.current = undefined; resolve(); };
          const timeout = setTimeout(done, 1100);
          routeDone.current = done;
          router.push(url.pathname + url.search);
        });
        if (typeof document.startViewTransition === 'function') {
          const category = link.classList.contains('atelier-category') ? link : null;
          category?.classList.add('atelier-category-selected');
          void document.startViewTransition(push).finished.catch(() => {}).finally(() => {
            category?.classList.remove('atelier-category-selected');
            transition = false;
          });
        } else if (curtain.current) {
          const layer = curtain.current;
          gsap.fromTo(layer, { clipPath: 'inset(100% 0 0)' }, { clipPath: 'inset(0)', duration: .3, ease: 'power2.inOut',
            onComplete: () => { void push().then(() => gsap.to(layer, { clipPath: 'inset(0 0 100%)', duration: .3, ease: 'power2.inOut', onComplete: () => { transition = false; } })); },
          });
        } else void push().finally(() => { transition = false; });
      };
      document.addEventListener('click', navigate, true);
      return () => {
        reset();
        removeEventListener('pointermove', pointer);
        document.removeEventListener('pointerleave', reset);
        removeEventListener('keydown', reset);
        document.removeEventListener('click', navigate, true);
      };
    });
    return () => {
      media.revert();
      removeEventListener('scroll', progress);
      removeEventListener('resize', progress);
    };
  }, [pathname, router]);

  return <>
    <div ref={thread} className="atelier-progress" aria-hidden="true"><span /><i>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 21 17 7m-1 2c-3-3 2-7 4-5s-2 7-5 4M3 21c0-5 2-7 6-7" /></svg>
    </i></div>
    <div ref={curtain} className="atelier-curtain" aria-hidden="true" />
    {pathname === '/' && <div className="atelier-cursor" aria-hidden="true"><div ref={ring} /><i ref={dot} /></div>}
    {intro && <div className="atelier-intro">
      <div className="atelier-intro-panel" /><div className="atelier-intro-panel" />
      <svg viewBox="0 0 112 45" fill="none" aria-hidden="true"><path pathLength="1" d="M7 3v23c0 18 23 18 23 0V3M42 3l14 36L68 9l13 30L98 3" /></svg>
      <button onClick={() => { introDeadline.current = -1; setIntro(false); document.documentElement.classList.remove('atelier-loading'); }}>Skip intro</button>
    </div>}
  </>;
}
