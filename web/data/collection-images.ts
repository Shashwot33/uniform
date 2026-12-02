import type { CatalogCategorySlug } from './catalog';

const imageNumbers = {
  school: { assembled: 1, exploded: 3 },
  college: { assembled: 2, exploded: 1 },
  hospital: { assembled: 3, exploded: 2 },
} as const satisfies Record<CatalogCategorySlug, { assembled: number; exploded: number }>;

export function collectionImage(category: CatalogCategorySlug, state: 'assembled' | 'exploded') {
  return `/images/no-background/uniform-world-${state}-v2/item_${imageNumbers[category][state]}.png`;
}
