// ALL PRICES AND CLOTH DETAILS ARE PLACEHOLDERS. REPLACE BEFORE LAUNCH.
import { suppliedPieces, type SuppliedCategory } from './supplied-pieces';

export const categorySlugs = ['school', 'college', 'hospital'] as const;
export type CatalogCategorySlug = (typeof categorySlugs)[number];
export type CatalogGender = 'men' | 'women';

type ClothDetails = {
  fabric: string;
  weight: string;
  fit: string;
  colours: string;
  care: string;
  sizes: string;
};

export type CatalogPiece = {
  slug: string;
  name: string;
  price: number;
  bulkPrice: number;
  image: string;
  cloth: ClothDetails;
  description: string;
};

const placeholderCloth: ClothDetails = {
  fabric: 'Confirmed with your order',
  weight: 'Varies by fabric',
  fit: 'Regular',
  colours: 'Custom colours available',
  care: 'Follow the garment care label',
  sizes: 'XS to XXL',
};

const schoolPhotoSlugs = new Set(['shirt','blazer','sweater','trousers','navy-trousers','shoes']);

function makePiece(
  category: CatalogCategorySlug,
  gender: CatalogGender,
  slug: string,
  name: string,
  price: number,
  description: string,
): CatalogPiece {
  return {
    slug,
    name,
    price,
    bulkPrice: Math.round((price * 0.91) / 10) * 10,
    image: category === 'school' && schoolPhotoSlugs.has(slug)
      ? `/pieces/school-catalog/${slug}.webp`
      : `/pieces/${category}-${gender}-${slug}.webp`,
    cloth: { ...placeholderCloth },
    description,
  };
}

function extraPieces(category:SuppliedCategory, gender:CatalogGender):CatalogPiece[] {
  return suppliedPieces[category][gender].map(([slug,name,price]) => ({
    ...makePiece(category,gender,slug,name,price,`${name} for the ${category} uniform collection.`),
    image:`/pieces/catalog/${category}-${gender}-${slug}.webp`,
  }));
}

export const catalog = {
  school: {
    name: 'School',
    description: 'Blazers, shirts and skirts or trousers, for boys and girls.',
    genders: {
      men: {
        pieces: [
          makePiece('school', 'men', 'blazer', 'Crest blazer', 2850, "A smart school blazer, finished with your institution's colours and crest."),
          makePiece('school', 'men', 'shirt', 'Oxford shirt', 1150, 'A comfortable uniform shirt made for busy school days.'),
          makePiece('school', 'men', 'trousers', 'Grey trousers', 1350, 'Hard-wearing tailored trousers with a comfortable everyday fit.'),
          makePiece('school', 'men', 'navy-trousers', 'Navy trousers', 1550, 'Tailored navy trousers for everyday school wear.'),
          makePiece('school', 'men', 'tie', 'Striped tie', 450, 'Made-to-order striped tie with configurable finish.'),
          makePiece('school', 'men', 'sweater', 'Knit sweater', 1650, 'Made-to-order v-neck sweater with configurable finish.'),
          makePiece('school', 'men', 'shoes', 'School shoes', 2200, 'Made-to-order school shoes with configurable finish.'),
        ],
      },
      women: {
        pieces: [
          makePiece('school', 'women', 'blazer', 'Crest blazer', 2850, "A smart school blazer, finished with your institution's colours and crest."),
          makePiece('school', 'women', 'shirt', 'Oxford shirt', 1150, 'A comfortable uniform shirt made for busy school days.'),
          makePiece('school', 'women', 'skirt', 'Skirt', 1300, 'A practical uniform skirt with a comfortable everyday fit.'),
          makePiece('school', 'women', 'tie', 'Striped tie', 450, 'Made-to-order striped tie with configurable finish.'),
          makePiece('school', 'women', 'sweater', 'Knit sweater', 1650, 'Made-to-order v-neck sweater with configurable finish.'),
          makePiece('school', 'women', 'shoes', 'School shoes', 2200, 'Made-to-order school shoes with configurable finish.'),
          makePiece('school', 'women', 'trousers', 'Grey trousers', 1350, 'Made-to-order school trousers with configurable finish.'),
          makePiece('school', 'women', 'navy-trousers', 'Navy trousers', 1550, 'Tailored navy trousers for everyday school wear.'),
        ],
      },
    },
  },
  college: {
    name: 'College',
    description: 'Track jackets, T-shirts and track pants for teams and PE.',
    genders: {
      men: {
        pieces: [
          makePiece('college', 'men', 'jacket', 'Track jacket', 2400, 'A lightweight team jacket for training, travel and campus life.'),
          makePiece('college', 'men', 'tshirt', 'T-shirt', 700, 'A soft, breathable T-shirt for teams and physical education.'),
          makePiece('college', 'men', 'track-pants', 'Track pants', 1400, 'Easy-moving track pants designed for practice and PE.'),
          makePiece('college', 'men', 'sneakers', 'Sneakers', 1800, 'A dependable pair of sneakers for training and everyday wear.'),
          ...extraPieces('college','men'),
        ],
      },
      women: {
        pieces: [
          makePiece('college', 'women', 'jacket', 'Track jacket', 2400, 'A lightweight team jacket for training, travel and campus life.'),
          makePiece('college', 'women', 'tshirt', 'T-shirt', 700, 'A soft, breathable T-shirt for teams and physical education.'),
          makePiece('college', 'women', 'track-pants', 'Track pants', 1400, 'Easy-moving track pants designed for practice and PE.'),
          makePiece('college', 'women', 'sneakers', 'Sneakers', 1800, 'A dependable pair of sneakers for training and everyday wear.'),
          ...extraPieces('college','women'),
        ],
      },
    },
  },
  hospital: {
    name: 'Hospital',
    description: 'Lab coats, shirts and trousers for clinics and nursing colleges.',
    genders: {
      men: {
        pieces: [
          makePiece('hospital', 'men', 'lab-coat', 'Lab coat', 1700, 'A clean, professional lab coat for clinical and classroom settings.'),
          makePiece('hospital', 'men', 'shirt', 'Shirt', 850, 'A comfortable work shirt made for long shifts and daily care.'),
          makePiece('hospital', 'men', 'trousers', 'Trousers', 1300, 'Practical uniform trousers made for comfort through every shift.'),
          makePiece('hospital', 'men', 'scrub-top', 'V-neck scrub top', 1200, 'Made-to-order v-neck scrub top with configurable finish.'),
          makePiece('hospital', 'men', 'scrub-pants', 'Scrub trousers', 1450, 'Made-to-order scrub trousers with configurable finish.'),
          makePiece('hospital', 'men', 'shoes', 'Work shoes', 1650, 'Made-to-order work shoes with configurable finish.'),
          ...extraPieces('hospital','men'),
        ],
      },
      women: {
        pieces: [
          makePiece('hospital', 'women', 'lab-coat', 'Lab coat', 1700, 'A clean, professional lab coat for clinical and classroom settings.'),
          makePiece('hospital', 'women', 'shirt', 'Shirt', 850, 'A comfortable work shirt made for long shifts and daily care.'),
          makePiece('hospital', 'women', 'trousers', 'Trousers', 1300, 'Practical uniform trousers made for comfort through every shift.'),
          makePiece('hospital', 'women', 'scrub-top', 'V-neck scrub top', 1200, 'Made-to-order v-neck scrub top with configurable finish.'),
          makePiece('hospital', 'women', 'scrub-pants', 'Scrub trousers', 1450, 'Made-to-order scrub trousers with configurable finish.'),
          makePiece('hospital', 'women', 'shoes', 'Work shoes', 1650, 'Made-to-order work shoes with configurable finish.'),
          ...extraPieces('hospital','women'),
        ],
      },
    },
  },
} satisfies Record<
  CatalogCategorySlug,
  {
    name: string;
    description: string;
    genders: Record<CatalogGender, { pieces: CatalogPiece[] }>;
  }
>;
