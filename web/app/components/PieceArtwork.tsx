'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

type Props = {
  image: string;
  fallbackImage?: string;
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export default function PieceArtwork({
  image,
  fallbackImage,
  name,
  className = '',
  sizes = '(max-width: 700px) 90vw, 45vw',
  priority = false,
}: Props) {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedFallback, setFailedFallback] = useState(false);
  const source = !failedPrimary ? image : fallbackImage && !failedFallback ? fallbackImage : null;

  useEffect(() => {
    setFailedPrimary(false);
    setFailedFallback(false);
  }, [image, fallbackImage]);

  return (
    <div className={`piece-artwork${className ? ` ${className}` : ''}`}>
      {source ? (
        <Image
          alt=""
          className="piece-artwork-img"
          fill
          priority={priority}
          sizes={sizes}
          src={source}
          unoptimized
          onError={() => {
            if (!failedPrimary && fallbackImage && image !== fallbackImage) {
              setFailedPrimary(true);
              return;
            }
            if (source === fallbackImage) setFailedFallback(true);
            else setFailedPrimary(true);
          }}
        />
      ) : (
        <div className="piece-artwork-placeholder" role="img" aria-label={`${name} placeholder`}>
          <span className="piece-artwork-placeholder-shape" aria-hidden="true" />
          <span>{name}</span>
        </div>
      )}
    </div>
  );
}
