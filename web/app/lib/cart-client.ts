'use client';

import { useSyncExternalStore } from 'react';
import { lineKey, maxQuantity, parseLine, type CartLine } from './cart';

const key = 'uniform-world-cart-v1';
const empty:CartLine[] = [];
let raw:string | null | undefined;
let snapshot = empty;
const listeners = new Set<() => void>();
function read() {
  try {
    const latest = localStorage.getItem(key);
    if (latest !== raw) {
      raw = latest;
      const parsed:unknown = JSON.parse(latest ?? '[]');
      snapshot = Array.isArray(parsed) ? parsed.flatMap(value => { const line = parseLine(value); return line ? [line] : []; }) : empty;
    }
  } catch {}
  return snapshot;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage',listener);
  return () => { window.removeEventListener('storage',listener); listeners.delete(listener); };
}
export function useCart() { return useSyncExternalStore(subscribe,read,() => empty); }
export function getCart() { return read(); }
export function updateCart(lines:CartLine[]) {
  raw = JSON.stringify(lines);
  snapshot = lines;
  try { localStorage.setItem(key, raw); }
  catch { /* Keep the current cart in memory when storage is unavailable. */ }
  listeners.forEach(listener => listener());
}
export function addToCart(lines:CartLine[]) {
  const result = new Map(read().map(line => [lineKey(line),line]));
  lines.forEach(line => {
    const id = lineKey(line);
    result.set(id,{ ...line, quantity:Math.min(maxQuantity,(result.get(id)?.quantity ?? 0) + line.quantity) });
  });
  updateCart([...result.values()]);
}
