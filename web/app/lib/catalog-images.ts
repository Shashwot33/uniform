import { type CatalogCategorySlug, type CatalogGender, type CatalogPiece } from '../../data/catalog';
import { publicFileExists } from './public-file';

function alternateImage(
  category: CatalogCategorySlug,
  gender: CatalogGender,
  slug: string,
): string | undefined {
  if (gender === 'women' && (category === 'college' || category === 'hospital')) {
    return `/pieces/${category}-men-${slug}.webp`;
  }
  return undefined;
}

export async function resolvePieceArtwork(
  category: CatalogCategorySlug,
  gender: CatalogGender,
  piece: CatalogPiece,
): Promise<{ image: string; fallbackImage?: string }> {
  const alternate = alternateImage(category, gender, piece.slug);
  const [primaryExists, alternateExists] = await Promise.all([
    publicFileExists(piece.image),
    alternate ? publicFileExists(alternate) : Promise.resolve(false),
  ]);

  if (primaryExists) {
    return {
      image: piece.image,
      fallbackImage: alternateExists ? alternate : undefined,
    };
  }
  if (alternateExists && alternate) return { image: alternate };
  return { image: '' };
}
