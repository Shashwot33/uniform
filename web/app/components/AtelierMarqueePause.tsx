'use client';

import { useState } from 'react';

export default function AtelierMarqueePause() {
  const [paused, setPaused] = useState(false);
  return <button className="atelier-marquee-pause" type="button" aria-pressed={paused} onClick={() => {
    setPaused(!paused);
    window.dispatchEvent(new CustomEvent('atelier-marquee-pause', { detail: !paused }));
  }}>Pause crests</button>;
}
