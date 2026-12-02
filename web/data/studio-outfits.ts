import { getProduct, type CatalogCategorySlug, type CatalogGender, type ShopProduct } from './shop';

type Outfit = { image: string; name: string; pieces: ShopProduct[] };

function outfit(category: CatalogCategorySlug, gender: CatalogGender, image: string, name: string, slugs: string[]): Outfit {
  return {
    image: `/uniform-studio/models/${image}.webp`,
    name,
    pieces: slugs.map((slug) => {
      const id = `${category}/${gender}/${slug}`;
      const product = getProduct(id);
      if (!product) throw new Error(`Unknown uniform studio product: ${id}`);
      return product;
    }),
  };
}

const collegePieces = ['jacket', 'tshirt', 'track-pants', 'sneakers'];

export const studioOutfits = {
  school: {
    men: [
      outfit('school', 'men', 'boy-1', 'School blazer set', ['blazer', 'shirt', 'tie', 'trousers', 'shoes']),
      outfit('school', 'men', 'boy-2', 'School shirt set', ['shirt', 'tie', 'trousers', 'shoes']),
      outfit('school', 'men', 'boy-sweater', 'School sweater set', ['sweater', 'shirt', 'tie', 'trousers', 'shoes']),
    ],
    women: [
      outfit('school', 'women', 'girl-1', 'School blazer and skirt set', ['blazer', 'shirt', 'tie', 'skirt', 'shoes']),
      outfit('school', 'women', 'girl-2', 'School shirt and skirt set', ['shirt', 'tie', 'skirt', 'shoes']),
      outfit('school', 'women', 'girl-sweater', 'School sweater and skirt set', ['sweater', 'shirt', 'tie', 'skirt', 'shoes']),
    ],
  },
  college: {
    men: [outfit('college', 'men', 'college-men', 'College tracksuit set', collegePieces)],
    women: [outfit('college', 'women', 'college-women', 'College tracksuit set', collegePieces)],
  },
  hospital: {
    men: [
      outfit('hospital', 'men', 'doctor-1', 'Lab coat and navy scrub set', ['white-lab-coat', 'navy-scrub-top', 'navy-scrub-pant', 'ward-shoes']),
      outfit('hospital', 'men', 'doctor-2', 'Clinical shirt set', ['shirt', 'clinical-trousers', 'ward-shoes']),
      outfit('hospital', 'men', 'doctor-scrubs', 'Clinical scrub set', ['scrub-top', 'scrub-pants', 'shoes']),
    ],
    women: [
      outfit('hospital', 'women', 'nurse-1', 'Nursing scrub set', ['scrub-top', 'scrub-pants', 'nursing-clogs']),
      outfit('hospital', 'women', 'nurse-coat', 'Nursing lab coat set', ['lab-coat', 'scrub-top', 'scrub-pants', 'nursing-clogs']),
    ],
  },
} satisfies Record<CatalogCategorySlug, Record<CatalogGender, Outfit[]>>;
