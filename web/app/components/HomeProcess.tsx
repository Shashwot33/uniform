import Image from 'next/image';
import Link from 'next/link';
import { homeContent } from '../../data/home';
import type { ProcessStep } from '../../data/process';

export default function HomeProcess({ steps }: { steps: (ProcessStep & { imageAvailable: boolean })[] }) {
  return <section className="atelier-process atelier-section" data-warmth="0" aria-labelledby="home-process-heading">
    <header className="atelier-heading">
      <p className="eyebrow">07 / Our process</p>
      <h2 id="home-process-heading" data-reveal-heading>From enquiry to delivery <em>in six steps</em></h2>
      <Link className="text-link" href="/about">{homeContent.process.link}</Link>
    </header>
    <div className="atelier-process-window">
      <div className="atelier-process-track">
        <svg className="atelier-process-thread" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
          <path data-thread pathLength="1" d="M0 20Q50 2 100 20T200 20T300 20T400 20T500 20T600 20T700 20T800 20T900 20T1000 20T1100 20T1200 20" />
          <circle r="3" cy="20" data-process-bead />
        </svg>
        {steps.map((step) => <article key={step.id}>
          <span className="atelier-step-number" aria-hidden="true">{step.id.padStart(2, '0')}</span>
          <div className="atelier-process-photo">
            {step.imageAvailable ? <Image src={step.image} alt={`${step.title} process`} fill sizes="(max-width: 768px) 76vw, 30vw" /> : <span>{step.title}</span>}
          </div>
          <h3>{step.title}</h3><p>{step.short}</p><small>{step.duration}</small>
        </article>)}
      </div>
    </div>
  </section>;
}
