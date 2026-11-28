'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type Props = {
  as: 'h1' | 'h2' | 'h3';
  lines: readonly string[];
  className: string;
  id?: string;
};

export default function RevealHeading({ as: Tag, lines, className, id }: Props) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const heading = headingRef.current;
    if (!heading) throw new Error('Reveal heading element is missing.');

    gsap.registerPlugin(ScrollTrigger);
    const animation = gsap.fromTo(
      heading.querySelectorAll<HTMLElement>('.reveal-line-inner'),
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 1.1,
        stagger: 0.13,
        ease: 'power4.out',
        scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
      },
    );

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, []);

  return (
    <Tag
      className={`reveal-heading ${className}`}
      id={id}
      ref={headingRef}
      aria-label={lines.join(' ')}
    >
      {lines.map((line, index) => (
        <span className="reveal-line" key={`${index}-${line}`}>
          <span className="reveal-line-inner">{line}</span>
        </span>
      ))}
    </Tag>
  );
}
