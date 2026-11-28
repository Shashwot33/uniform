'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProcessStep } from '../../data/process';
import Placeholder from './Placeholder';
import RevealHeading from './RevealHeading';

type StepWithImage = ProcessStep & {
  imageAvailable: boolean;
};

export default function ProcessTimeline({ steps }: { steps: StepWithImage[] }) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timeline = timelineRef.current;
    const progress = progressRef.current;
    if (!timeline || !progress) throw new Error('Process timeline elements are missing.');

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        progress,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 68%',
            end: 'bottom 70%',
            scrub: true,
          },
        },
      );

      timeline.querySelectorAll<HTMLElement>('.process-step').forEach((step) => {
        gsap.fromTo(
          step,
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: 'power4.out',
            scrollTrigger: { trigger: step, start: 'top 82%', once: true },
          },
        );
        const image = step.querySelector<HTMLElement>('.process-image');
        if (image) {
          gsap.fromTo(
            image,
            { clipPath: 'inset(100% 0 0 0)' },
            {
              clipPath: 'inset(0 0 0 0)',
              duration: 1.1,
              ease: 'power4.out',
              scrollTrigger: { trigger: image, start: 'top 82%', once: true },
            },
          );
        }
      });
    }, timeline);

    ScrollTrigger.refresh();
    return () => context.revert();
  }, []);

  return (
    <div className="process-timeline" ref={timelineRef}>
      <div className="timeline-line" aria-hidden="true">
        <div className="timeline-line-progress" ref={progressRef} />
      </div>
      {steps.map((step, index) => (
        <article className={`process-step${index % 2 === 1 ? ' process-step-reverse' : ''}`} key={step.id}>
          <div className="process-image">
            {step.imageAvailable ? (
              <Image
                src={step.image}
                alt={`${step.title} process`}
                width={1000}
                height={1250}
                sizes="(max-width: 700px) 90vw, 42vw"
              />
            ) : (
              <Placeholder label={`${step.title} process image`} />
            )}
          </div>
          <div className="process-step-copy">
            <span className="process-step-number">{step.id}</span>
            <RevealHeading as="h3" lines={[step.title]} className="process-step-heading" />
            <p className="process-step-short">{step.short}</p>
            <p>{step.detail}</p>
            <span className="process-duration">{step.duration}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
