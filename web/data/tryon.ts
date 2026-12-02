export const slots = ['top', 'bottom', 'shoes', 'extra'] as const;
export type Slot = typeof slots[number];
export type PieceKey = `${'t' | 'b' | 's' | 'e'}${1 | 2 | 3}`;
export type Look = Record<Slot, PieceKey>;
export const ranges = ['classic', 'heritage', 'active', 'essential'] as const;
export const baseLook: Look = { top: 't1', bottom: 'b1', shoes: 's1', extra: 'e1' };
export const drawOrder = ['shoes', 'bottom', 'top', 'extra'] as const;
export const sweepRanges: Record<Slot, [number, number]> = {
  top: [.07, .62], bottom: [.30, .93], shoes: [.82, 1], extra: [.10, .55],
};
const prefixes = ['t', 'b', 's', 'e'] as const;
export function sheetCell(key: PieceKey) {
  return { column: Number(key[1]) - 1, row: prefixes.indexOf(key[0] as typeof prefixes[number]) };
}
const schoolTops = ['Navy blazer and shirt', 'Maroon blazer and shirt', 'Knit sweater and shirt'];
const templates = [
  ['Everyday Uniform', [1, 1, 1, 1]],
  ['Heritage Assembly', [2, 3, 1, 2]],
  ['Active Day', [3, 2, 2, 3]],
  ['Smart Layers', [2, 1, 3, 1]],
  ['Campus Classic', [1, 2, 1, 3]],
] as const;
// Sample prices in NPR for the try-on only.
const prices = [[3290, 3690, 2050], [1390, 1550, 1650], [2290, 1750, 2490], [350, 550, 250]];
function category(id: string, name: string, fallback: string, names: string[][]) {
  return {
    id, name, fallbackBase: `/uniform-studio/models/${fallback}.webp`,
    pieces: slots.flatMap((slot, row) => names[row].map((name, col) => {
      const range = ranges[(row + col) % ranges.length];
      return { key: `${prefixes[row]}${col + 1}` as PieceKey, slot, name, price: prices[row][col], range,
        tags: [range, col === 0 ? 'dress code' : 'daily wear', ...((row + col) % 2 === 0 ? ['uniform'] : [])] };
    })),
    looks: templates.map(([name, options]) => ({ name, keys: options.map((option, i) => `${prefixes[i]}${option}` as PieceKey) })),
  };
}
export const tryOnCategories = [
  category('school-girl', 'School Girl', 'girl-1', [schoolTops, ['Grey pleated skirt', 'Navy pleated skirt', 'Tartan pleated skirt'], ['Black leather shoes', 'White canvas shoes', 'Black Mary Janes'], ['House bow', 'Striped tie', 'Plain ribbon']]),
  category('school-boy', 'School Boy', 'boy-1', [schoolTops, ['Grey trousers', 'Navy trousers', 'Charcoal trousers'], ['Black leather shoes', 'White canvas shoes', 'Brown leather shoes'], ['Striped tie', 'Maroon tie', 'Plain navy tie']]),
  category('sports', 'Sports Tracksuit', 'college-men', [['Navy track jacket', 'Teal track jacket', 'Athletic tee'], ['Navy track pants', 'Charcoal track pants', 'Teal piped track pants'], ['White running shoes', 'Navy running shoes', 'Teal running shoes'], ['Team belt', 'Headband', 'Team scarf']]),
  category('medical', 'Doctor & Nurse', 'doctor-scrubs', [['Teal scrub top', 'Navy scrub top', 'White lab coat over scrubs'], ['Teal scrub pants', 'Navy scrub pants', 'Charcoal trousers'], ['White work shoes', 'Black work shoes', 'White clogs'], ['ID badge and lanyard', 'Stethoscope', 'Scrub cap']]),
];
export type TryOnCategory = typeof tryOnCategories[number];
export type Piece = TryOnCategory['pieces'][number];
export function pieceByKey(category: TryOnCategory, key: PieceKey) {
  return category.pieces.find((piece) => piece.key === key)!;
}
