import { catalog, categorySlugs, type CatalogGender } from './catalog';

export const piecePrices = {
  school: {
    men: Object.fromEntries(catalog.school.genders.men.pieces.map(({ slug, price }) => [slug, price])),
    women: Object.fromEntries(catalog.school.genders.women.pieces.map(({ slug, price }) => [slug, price])),
  },
  college: {
    men: Object.fromEntries(catalog.college.genders.men.pieces.map(({ slug, price }) => [slug, price])),
    women: Object.fromEntries(catalog.college.genders.women.pieces.map(({ slug, price }) => [slug, price])),
  },
  hospital: {
    men: Object.fromEntries(catalog.hospital.genders.men.pieces.map(({ slug, price }) => [slug, price])),
    women: Object.fromEntries(catalog.hospital.genders.women.pieces.map(({ slug, price }) => [slug, price])),
  },
} satisfies Record<
  (typeof categorySlugs)[number],
  Record<CatalogGender, Record<string, number>>
>;

export const fabricGrades = {
  Standard: 1,
  Better: 1.15,
  Best: 1.3,
} as const;

export type FabricGrade = keyof typeof fabricGrades;

export const bulkTiers = [
  { minSets: 25, discountPercent: 3 },
  { minSets: 50, discountPercent: 6 },
  { minSets: 100, discountPercent: 9 },
  { minSets: 250, discountPercent: 12 },
  { minSets: 500, discountPercent: 15 },
] as const;

export const logoEmbroideryPricePerPiece = 60;
export const rushDeliveryPercent = 10;
