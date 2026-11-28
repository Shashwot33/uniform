import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { UniformCategory, UniformPiece } from '../data/uniforms';

gsap.registerPlugin(ScrollTrigger);

type UniformStageProps = {
  mode: '2.5d' | '3d-slot';
  activeCategory: UniformCategory;
  scrollProgress?: number;
  pieces: UniformPiece[];
  color: string;
  logoUrl: string;
};

export function UniformStage({ mode, activeCategory, pieces, color, logoUrl }: UniformStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!sectionRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const desktop = gsap.matchMedia();
    desktop.add('(min-width: 768px)', () => {
      buildTimeline({ x: 280, y: 170 });
    });
    desktop.add('(max-width: 767px)', () => {
      buildTimeline({ x: 95, y: 92 });
    });

    function buildTimeline(radius: { x: number; y: number }) {
      const ctx = gsap.context(() => {
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom bottom', scrub: 1.2 },
        });

        timeline
          .to('.uniform-stage', { rotateX: 2, rotateY: -4, scale: 1.02, duration: 0.15 }, 0)
          .to('.piece-outer', { x: -radius.x, y: -radius.y, z: 90, rotation: -4, scale: 1.03, ease: 'power2.out', duration: 0.22 }, 0.15)
          .to('.piece-inner', { x: radius.x * 0.78, y: -radius.y * 0.72, z: 55, rotation: 3, ease: 'power2.out', duration: 0.22 }, 0.18)
          .to('.piece-accessory', { x: radius.x * 1.05, y: -radius.y * 0.12, z: 120, rotation: 12, ease: 'back.out(1.35)', duration: 0.22 }, 0.28)
          .to('.piece-bottom', { x: 0, y: radius.y * 0.95, z: 20, rotation: 2, ease: 'power2.out', duration: 0.22 }, 0.38)
          .to('.piece-shoe', { x: radius.x * 0.2, y: radius.y * 1.55, z: -35, scale: 0.96, ease: 'power2.out', duration: 0.22 }, 0.48)
          .to('.spec-card', { opacity: 1, y: 0, stagger: 0.025, ease: 'power2.out', duration: 0.16 }, 0.3)
          .to('.stage-shadow', { scaleX: 0.72, opacity: 0.14, duration: 0.28 }, 0.18)
          .to('.callout-line path', { strokeDashoffset: 0, ease: 'power2.out', stagger: 0.04, duration: 0.22 }, 0.32)
          .to('.uniform-piece', { x: 0, y: 0, z: 0, rotation: 0, scale: 1, ease: 'elastic.out(1, 0.72)', duration: 0.18 }, 0.78)
          .to('.spec-card', { opacity: 0, y: 18, stagger: 0.02, duration: 0.12 }, 0.82)
          .to('.callout-line path', { strokeDashoffset: 100, duration: 0.12 }, 0.82);

        gsap.to('.uniform-stage', {
          y: -6,
          rotationZ: 0.25,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }, sectionRef);
      return () => ctx.revert();
    }

    return () => desktop.revert();
  }, [pieces, activeCategory]);

  function handleMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setTilt({ x: ((event.clientY - rect.top) / rect.height - 0.5) * -7, y: ((event.clientX - rect.left) / rect.width - 0.5) * 9 });
  }

  return (
    <section className="exploded-section" ref={sectionRef}>
      <div className="stage-sticky">
        <div className="stage-heading"><p>UNIFORM SYSTEM / {activeCategory.toUpperCase()}</p><span>01 — 05</span></div>
        <div className={`uniform-stage ${mode}`} ref={stageRef} onMouseMove={handleMove} onMouseLeave={() => setTilt({ x: 0, y: 0 })} style={{ transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
          <div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="stage-shadow"/>
          {pieces.map((piece, index) => (
            <div key={piece.id} data-depth={(index + 2) * 0.12} className={`uniform-piece piece-${piece.id} piece-position-${index}`}>
              <svg viewBox="0 0 220 260" role="img" aria-label={piece.label}>
                {piece.id === 'outer' && <><path d="M78 34L110 18l32 16 42 42-30 22-20-18 12 142H74L86 80l-20 18-30-22z" fill={color} stroke="#14213D" strokeWidth="3"/><path d="M110 18v204" stroke="#F5EFE6" strokeWidth="3"/><circle cx="118" cy="92" r="3" fill="#C5A059"/><circle cx="118" cy="122" r="3" fill="#C5A059"/><circle cx="118" cy="152" r="3" fill="#C5A059"/><path d="M72 80l38 42 38-42" fill="none" stroke="#F5EFE6" strokeWidth="2"/></>}
                {piece.id === 'inner' && <><path d="M75 45l35-19 35 19 28 26-24 28-18-16 8 135H81l8-135-18 16-24-28z" fill="#fffdf7" stroke="#14213D" strokeWidth="3"/><path d="M110 26v192" stroke="#d9d3c7" strokeWidth="2"/><path d="M91 30l19 24 19-24" fill="none" stroke="#14213D" strokeWidth="3"/></>}
                {piece.id === 'accessory' && <><path d="M88 35h44l-8 32 18 118H78l18-118z" fill="#C5A059" stroke="#14213D" strokeWidth="3"/><path d="M96 48h28M92 74h36M88 112h44M84 150h52" stroke="#14213D" strokeWidth="4"/></>}
                {piece.id === 'bottom' && <><path d="M55 28h110l24 210H31z" fill="#14213D" stroke="#14213D" strokeWidth="3"/><path d="M110 28v210M65 38l45 200M155 38l-45 200" fill="none" stroke="#F5EFE6" strokeWidth="2"/></>}
                {piece.id === 'shoe' && <><path d="M25 170c23 2 44-21 57-51h58c8 26 31 51 55 58 12 4 13 27-2 32H27c-18-4-20-28-2-39z" fill="#14213D" stroke="#C5A059" strokeWidth="3"/><path d="M16 194h178" stroke="#fff" strokeWidth="4"/></>}
              </svg>
              {logoUrl && piece.id === 'outer' && <img className="stage-crest" src={logoUrl} alt="Uploaded school crest"/>}
              <span className="piece-label">{piece.shortLabel}</span>
            </div>
          ))}
          <svg className="callout-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M 50 20 L 18 12"/><path d="M 50 35 L 82 28"/><path d="M 58 48 L 88 42"/><path d="M 50 62 L 50 82"/><path d="M 42 74 L 68 92"/></svg>
          {pieces.map((piece, index) => (
            <article key={piece.id} className={`spec-card callout-${piece.id}`}>
              <span>{piece.shortLabel}</span><h3>{piece.label}</h3><p>{piece.fabric}</p><div><b>{piece.detail} · 240 GSM</b><small>{piece.options}</small></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
