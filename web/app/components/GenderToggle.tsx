'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import type { CategorySlug } from '../../data/categories';
import type { Gender } from '../lib/pricing';

export default function GenderToggle({
  category,
  gender,
}: {
  category: CategorySlug;
  gender: Gender;
}) {
  const router = useRouter();

  const changeGender = (href: string, event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;
    event.preventDefault();

    const scene = document.querySelector<HTMLElement>('.category-scene-section');
    if (!scene) {
      router.push(href, { scroll: false });
      return;
    }

    const pieces = scene.querySelectorAll<HTMLElement>(
      '.scene-piece, .scene-tag, .scene-mobile-piece, .scene-connector-wrap',
    );
    gsap.to(pieces, {
      autoAlpha: 0,
      scale: 0.84,
      duration: 0.18,
      stagger: 0.015,
      ease: 'power2.in',
      onComplete: () => router.push(href, { scroll: false }),
    });
  };

  return (
    <nav className="gender-toggle" aria-label="Uniform gender">
      {(['men', 'women'] as const).map((value) => {
        const href = value === 'men'
          ? `/categories/${category}`
          : `/categories/${category}?g=women`;
        return (
          <Link
            aria-current={gender === value ? 'page' : undefined}
            className={gender === value ? 'gender-toggle-active' : ''}
            href={href}
            key={value}
            onClick={(event) => {
              if (gender !== value) changeGender(href, event);
            }}
            scroll={false}
          >
            {value === 'men' ? 'Men' : 'Women'}
          </Link>
        );
      })}
    </nav>
  );
}
