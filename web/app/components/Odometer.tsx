'use client';

import { useEffect, useState } from 'react';
import { formatRupees } from '../lib/pricing';

function isDigit(value: string): boolean {
  return value >= '0' && value <= '9';
}

function OdometerColumn({
  digit,
  fromRight,
  active,
}: {
  digit: string;
  fromRight: number;
  active: boolean;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active) return;
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return (
    <span className="odometer-window">
      <span
        className="odometer-column"
        style={{
          transform: ready && active ? `translateY(-${digit}em)` : 'translateY(0)',
          transitionDelay: `${fromRight * 70}ms`,
        }}
      >
        {Array.from({ length: 10 }, (_, value) => (
          <span className="odometer-digit" key={value}>{value}</span>
        ))}
      </span>
    </span>
  );
}

export default function Odometer({ value, active = true }: { value: number; active?: boolean }) {
  const formatted = formatRupees(Math.abs(value));
  const segments = Array.from(formatted).map((character, index) => ({
    character,
    fromRight: formatted.slice(index + 1).replace(/\D/g, '').length,
  }));

  return (
    <span className="odometer" aria-hidden="true">
      {segments.map(({ character, fromRight }) =>
        isDigit(character) ? (
          <OdometerColumn
            active={active}
            digit={character}
            fromRight={fromRight}
            key={`digit-${fromRight}`}
          />
        ) : (
          <span className="odometer-separator" key={`${character}-${fromRight}`}>{character}</span>
        ),
      )}
    </span>
  );
}
