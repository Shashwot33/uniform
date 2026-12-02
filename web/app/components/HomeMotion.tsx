'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

const desktopHero = '(min-width: 1025px) and (hover: hover) and (pointer: fine)';

function revealOutfit(timeline: gsap.core.Timeline, look: HTMLElement, at: number) {
  const assembled = look.querySelector('.hero-assembled');
  const exploded = look.querySelector('.hero-exploded');
  const scanner = look.querySelector('.hero-scan');
  return timeline
    .fromTo(scanner, { yPercent: 0, opacity: 0 }, { yPercent: 100, opacity: 1, duration: .64, ease: 'none' }, at)
    .fromTo(exploded, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .64, ease: 'none' }, at)
    .fromTo(assembled, { clipPath: 'inset(0% 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)', duration: .64, ease: 'none' }, at)
    .to(scanner, { opacity: 0, duration: .14 }, at + .64)
    .fromTo(look.querySelector('.hero-look-flash'), { opacity: 0 }, { opacity: .7, duration: .2, yoyo: true, repeat: 1 }, at + .54)
    .to(exploded, { scale: 1.065, duration: .38, ease: 'power2.out' }, at + .58);
}

export default function HomeMotion() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>('.atelier-home');
    if (!home) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const media = gsap.matchMedia();
    const hero = home.querySelector<HTMLElement>('.atelier-hero');
    const looks = gsap.utils.toArray<HTMLElement>('.hero-look', hero ?? home);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const splits = [...home.querySelectorAll<HTMLElement>('[data-reveal-heading]')].map((element) => SplitText.create(element, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit(self) {
          const hero = element.id === 'home-hero-title';
          if (element.id === 'atelier-category-title') {
            self.masks.forEach((mask) => mask.classList.add('atelier-collection-mask'));
          }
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
    if (hero) {
      media.add({ desktop: desktopHero, motion: '(prefers-reduced-motion: no-preference)' }, ({ conditions }) => {
        if (!conditions?.motion) return;
        const entry = looks.map((look) => look.querySelector('.hero-look-entry'));
        gsap.from(entry, {
          opacity: 0, y: 50, filter: 'blur(4px)', duration: .72, stagger: .16, ease: 'power3.out',
          delay: document.documentElement.classList.contains('atelier-loading') ? 1.36 : .9,
          clearProps: 'opacity,transform,filter',
        });
        if (!conditions.desktop) {
          looks.forEach((look) => revealOutfit(gsap.timeline({
            scrollTrigger: { trigger: look, start: 'top 76%', once: true },
          }), look, 0));
          return;
        }

        const workroom = hero.querySelector('.hero-workroom')!;
        const copy = hero.querySelector('.atelier-hero-copy');
        const stageX = gsap.quickTo(workroom, 'rotationY', { duration: .65, ease: 'power3.out' });
        const stageY = gsap.quickTo(workroom, 'rotationX', { duration: .65, ease: 'power3.out' });
        const depth = looks.map((look) => gsap.quickTo(look.querySelector('.hero-look-depth'), 'x', { duration: .6, ease: 'power3.out' }));
        const reset = () => { stageX(0); stageY(0); depth.forEach((move) => move(0)); };
        const move = (event: PointerEvent) => {
          if (event.pointerType !== 'mouse' || hero.dataset.sequence === 'active') return;
          const bounds = hero.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          stageX(x * 8);
          stageY(-y * 6);
          depth.forEach((adjust, index) => adjust(x * (10 + 8 * index)));
        };
        hero.addEventListener('pointermove', move);
        hero.addEventListener('pointerleave', reset);

        const sequence = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            id: 'hero-exploded-looks', trigger: hero, start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.5),
            pin: true, scrub: .45, anticipatePin: 1, invalidateOnRefresh: true,
          },
          onUpdate(this: gsap.core.Timeline) {
            const active = this.progress() > .012 && this.progress() < .985;
            if (active && hero.dataset.sequence !== 'active') reset();
            hero.dataset.sequence = active ? 'active' : 'idle';
          },
        });
        sequence.to(copy, { autoAlpha: 0, y: -24, duration: .65 }, 0);
        looks.forEach((look, index) => {
          const at = .6 + index * 3.55;
          const others = looks.filter((other) => other !== look);
          const caption = look.querySelector('.hero-look-caption');
          const leaders = look.querySelectorAll('.hero-leader');
          const labels = look.querySelectorAll('.hero-look-caption a');
          const exploded = look.querySelector('.hero-exploded');
          const assembled = look.querySelector('.hero-assembled');
          sequence.to(others, { opacity: .08, duration: .48 }, at)
            .to(look, { x: () => hero.clientWidth / 2 - look.offsetLeft, scale: 1.12, duration: .5 }, at);
          revealOutfit(sequence, look, at + .5);
          sequence.to(caption, { autoAlpha: 1, duration: .18 }, at + 1.05)
            .fromTo(leaders, { scaleX: 0 }, { scaleX: 1, stagger: .08, duration: .3 }, at + 1.08)
            .fromTo(labels, { opacity: 0, x: -8 }, { opacity: 1, x: 0, stagger: .08, duration: .34 }, at + 1.13)
            .to(caption, { autoAlpha: 0, duration: .28 }, at + 2.35)
            .to(exploded, { clipPath: 'inset(0 0 100% 0)', scale: 1, duration: .45 }, at + 2.55)
            .to(assembled, { clipPath: 'inset(0% 0 0 0)', duration: .45 }, at + 2.55)
            .to(look, { x: 0, scale: 1, duration: .45 }, at + 3)
            .to(others, { opacity: 1, duration: .45 }, at + 3);
        });
        sequence.to(copy, { autoAlpha: 1, y: 0, duration: .42 }, '>');
        ScrollTrigger.sort();
        return () => {
          hero.removeEventListener('pointermove', move);
          hero.removeEventListener('pointerleave', reset);
          delete hero.dataset.sequence;
        };
      });
    }
    media.add('(min-width: 1025px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const viewport = home.querySelector<HTMLElement>('.atelier-process-window')!;
      const track = viewport.querySelector<HTMLElement>('.atelier-process-track')!;
      const travel = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      gsap.timeline({ scrollTrigger: {
        trigger: viewport, start: 'top 12%', end: () => '+=' + travel(), pin: true, scrub: .7, invalidateOnRefresh: true,
      } })
        .to(track, { x: () => -travel(), ease: 'none' }, 0)
        .fromTo(track.querySelector('[data-thread]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none' }, 0)
        .fromTo(track.querySelector('[data-process-bead]'), { attr: { cx: 0 } }, { attr: { cx: 1200 }, ease: 'none' }, 0);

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
        window.removeEventListener('atelier-scroll', speed);
        window.removeEventListener('atelier-marquee-pause', pauseMarquee);
      };
    });
    return () => {
      media.revert();
      document.querySelector<HTMLElement>('.atelier-background')?.style.removeProperty('--bg-warmth');
    };
  }, []);
  return null;
}
