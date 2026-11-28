'use client';

import type { PointerEvent } from 'react';
import PieceArtwork from './PieceArtwork';

type Props = {
  image: string;
  fallbackImage?: string;
  name: string;
};

export default function ProductVisual({ image, fallbackImage, name }: Props) {
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== 'mouse'
      || window.matchMedia('(max-width: 700px)').matches
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--tilt-x', `${-y * 12}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${x * 12}deg`);
  };

  const resetTilt = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div
      className="product-visual-panel"
      onPointerLeave={resetTilt}
      onPointerMove={tilt}
    >
      <div className="product-visual-float">
        <PieceArtwork
          className="product-visual-artwork"
          fallbackImage={fallbackImage}
          image={image}
          name={name}
          priority
          sizes="(max-width: 700px) 90vw, 45vw"
        />
      </div>
    </div>
  );
}
