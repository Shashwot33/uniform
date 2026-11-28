'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { homeContent } from '../../data/home';
import type { ProcessStep } from '../../data/process';
import Placeholder from './Placeholder';

type Step = ProcessStep & { imageAvailable: boolean };

function StepImage({ step }: { step: Step }) {
  return step.imageAvailable ? (
    <Image
      src={step.image}
      alt={`${step.title} process`}
      width={1000}
      height={1250}
      sizes="(max-width: 700px) 90vw, 40vw"
    />
  ) : (
    <Placeholder label={`${step.title} process image`} />
  );
}

export default function HomeProcess({ steps }: { steps: Step[] }) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) throw new Error('Home process list is missing.');
    gsap.registerPlugin(ScrollTrigger);
    const triggers = Array.from(list.querySelectorAll<HTMLElement>('.home-process-step')).map(
      (step, index) => ScrollTrigger.create({
        trigger: step,
        start: 'top 52%',
        end: 'bottom 52%',
        onToggle: (self) => {
          if (self.isActive) setActiveIndex(index);
        },
        onRefresh: (self) => {
          if (self.isActive) setActiveIndex(index);
        },
      }),
    );
    return () => triggers.forEach((trigger) => trigger.kill());
  }, [steps.length]);

  return (
    <section className="home-process-section" aria-labelledby="home-process-heading">
      <div className="home-section-heading home-process-heading">
        <p className="eyebrow">{homeContent.process.eyebrow}</p>
        <h2 className="section-heading" id="home-process-heading">{homeContent.process.heading}</h2>
      </div>
      <div className="home-process-layout">
        <div className="home-process-sticky-visual" aria-hidden="true">
          <div className="home-process-frame">
            {steps.map((step, index) => (
              <div
                className={`home-process-visual-layer${activeIndex === index ? ' home-process-visual-active' : ''}`}
                key={step.id}
              >
                <StepImage step={step} />
                <span className="home-process-visual-label">{step.title}</span>
              </div>
            ))}
          </div>
          <span className="home-process-frame-caption">01—06 / Made to measure</span>
        </div>
        <div className="home-process-list" ref={listRef}>
          {steps.map((step, index) => (
            <article
              className={`home-process-step${activeIndex === index ? ' home-process-step-active' : ''}`}
              key={step.id}
            >
              <div className="home-process-mobile-visual">
                <StepImage step={step} />
              </div>
              <div className="home-process-copy">
                <span className="home-process-number">{step.id.padStart(2, '0')}</span>
                <h3>{step.title}</h3>
                <p>{step.short}</p>
                <span className="process-duration">{step.duration}</span>
              </div>
            </article>
          ))}
          <Link className="text-link home-process-link" href="/about">{homeContent.process.link}</Link>
        </div>
      </div>
    </section>
  );
}
