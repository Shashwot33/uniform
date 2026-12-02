import { drawOrder, sweepRanges, type Look, type PieceKey, type Slot, type TryOnCategory } from '../../data/tryon';

function loadImage(url: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

export async function loadCompositor(category: TryOnCategory, assets: string[]) {
  const root = `/tryon/${category.id}`;
  const optionalImage = (file: string) => assets.includes(file) ? loadImage(`${root}/${file}`) : Promise.resolve(null);
  const original = await optionalImage('base.webp');
  const base = original ?? await loadImage(category.fallbackBase);
  const height = Math.min(base?.naturalHeight ?? 1506, 1600);
  const width = Math.round(height * (base ? base.naturalWidth / base.naturalHeight : 1000 / 1506));
  const layers = new Map<PieceKey, Promise<HTMLCanvasElement | null>>();
  function layer(key: PieceKey, slot: Slot) {
    const cached = layers.get(key);
    if (cached) return cached;
    const pending = (async () => {
      if (!original) return null;
      const photo = await optionalImage(`${key}.webp`);
      if (!photo || photo.naturalWidth !== original.naturalWidth || photo.naturalHeight !== original.naturalHeight) return null;
      const mask = await optionalImage(`masks/${key}.png`);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      if (mask) ctx.drawImage(mask, 0, 0, width, height);
      else {
        const [start, end] = sweepRanges[slot];
        const gradient = ctx.createLinearGradient(0, start * height, 0, end * height);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(.085, 'white');
        gradient.addColorStop(.915, 'white');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, start * height, width, (end - start) * height);
      }
      const clipped = canvas.cloneNode() as HTMLCanvasElement;
      const paint = clipped.getContext('2d')!;
      paint.drawImage(canvas, 0, 0);
      paint.globalCompositeOperation = 'source-in';
      paint.drawImage(photo, 0, 0, width, height);
      masks.set(clipped, canvas);
      return clipped;
    })();
    layers.set(key, pending);
    return pending;
  }
  const masks = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  function draw(canvas: HTMLCanvasElement, look: Look) {
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    if (base) ctx.drawImage(base, 0, 0, width, height);
    for (const slot of drawOrder) {
      const clipped = ready.get(look[slot]);
      if (!clipped) continue;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(masks.get(clipped)!, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(clipped, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
  const ready = new Map<PieceKey, HTMLCanvasElement>();
  return {
    width, height, fallback: !original, sheet: Boolean(await optionalImage('sheet.webp')),
    async prepare(key: PieceKey, slot: Slot) {
      if (key[1] === '1') return true;
      const masked = await layer(key, slot);
      if (masked) ready.set(key, masked);
      return Boolean(masked);
    },
    draw,
  };
}

export function sweep(old: HTMLCanvasElement, next: HTMLCanvasElement, glint: HTMLElement, slot: Slot, finish: () => void) {
  let frame = 0;
  const clear = () => {
    cancelAnimationFrame(frame);
    old.style.clipPath = '';
    next.style.clipPath = 'inset(100%)';
    glint.hidden = true;
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    clear();
    finish();
    return clear;
  }
  const [start, end] = sweepRanges[slot];
  const beginning = performance.now();
  glint.hidden = false;
  const tick = (now: number) => {
    const progress = Math.min(1, Math.max(0, (now - beginning) / 720));
    const y = 100 * (start + (end - start) * (.5 - .5 * Math.cos(Math.PI * progress)));
    next.style.clipPath = `inset(0 0 ${100 - y}% 0)`;
    old.style.clipPath = `inset(${y}% 0 0)`;
    glint.style.top = `${y}%`;
    if (progress < 1) frame = requestAnimationFrame(tick);
    else {
      finish();
      clear();
    }
  };
  tick(beginning);
  return clear;
}
