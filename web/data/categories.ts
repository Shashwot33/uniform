import { catalog, categorySlugs } from './catalog';

export const categories = categorySlugs.map((slug, index) => ({
  slug,
  name: catalog[slug].name,
  number: String(index + 1).padStart(2, '0'),
  description: catalog[slug].description,
}));

export type CategoryName = (typeof categories)[number]['name'];
export type CategorySlug = (typeof categorySlugs)[number];
