import { getProduct, sizes } from '../../data/shop';

export type CartLine = { id:string; size:string; color:string; quantity:number; crest?: string };
export const maxQuantity = 50;
export function validCrest(value: unknown): value is string {
  return typeof value === 'string' && (/^\/logos\/school-[1-4]\.svg$/.test(value) ||
    (value.length <= 45000 && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)));
}
export function parseLine(raw: unknown): CartLine | null {
  if (!raw || typeof raw !== 'object') return null;
  const { id, size, color, quantity, crest } = raw as CartLine;
  if (typeof id !== 'string' || !getProduct(id) || !sizes.some(option => option === size)
    || typeof color !== 'string' || !/^#[a-f\d]{6}$/i.test(color)
    || !Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity
    || (crest !== undefined && !validCrest(crest))) return null;
  return { id, size, color: color.toLowerCase(), quantity, ...(crest ? { crest } : {}) };
}
export function lineKey({id,size,color,crest}:CartLine) { return JSON.stringify([id,size,color,crest ?? '']); }
export function subtotal(lines:CartLine[]) { return lines.reduce((sum,line) => sum + (getProduct(line.id)?.price ?? 0)*line.quantity,0); }
