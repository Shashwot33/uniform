// ALL PRICES AND CLOTH DETAILS ARE PLACEHOLDERS. REPLACE BEFORE LAUNCH.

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
  fabric: '[polyester viscose blend]',
  weight: '[180 GSM]',
  fit: '[regular]',
  colours: '[navy with gold piping]',
  care: '[machine wash cold, do not bleach]',
  sizes: '[S to XXL]',
};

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
    image: `/pieces/${category}-${gender}-${slug}.webp`,
    cloth: { ...placeholderCloth },
    description,
  };
}

export const catalog = {
  school: {
    name: 'School',
    description: 'Blazers, shirts and skirts or trousers, for boys and girls.',
    genders: {
      men: {
        pieces: [
          makePiece('school', 'men', 'blazer', 'Blazer', 3200, "A smart school blazer, finished with your institution's colours and crest."),
          makePiece('school', 'men', 'shirt', 'Shirt', 900, 'A comfortable uniform shirt made for busy school days.'),
          makePiece('school', 'men', 'trousers', 'Trousers', 1500, 'Hard-wearing tailored trousers with a comfortable everyday fit.'),
        ],
      },
      women: {
        pieces: [
          makePiece('school', 'women', 'blazer', 'Blazer', 3000, "A smart school blazer, finished with your institution's colours and crest."),
          makePiece('school', 'women', 'shirt', 'Shirt', 850, 'A comfortable uniform shirt made for busy school days.'),
          makePiece('school', 'women', 'skirt', 'Skirt', 1300, 'A practical uniform skirt with a comfortable everyday fit.'),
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
        ],
      },
      women: {
        pieces: [
          makePiece('college', 'women', 'jacket', 'Track jacket', 2400, 'A lightweight team jacket for training, travel and campus life.'),
          makePiece('college', 'women', 'tshirt', 'T-shirt', 700, 'A soft, breathable T-shirt for teams and physical education.'),
          makePiece('college', 'women', 'track-pants', 'Track pants', 1400, 'Easy-moving track pants designed for practice and PE.'),
          makePiece('college', 'women', 'sneakers', 'Sneakers', 1800, 'A dependable pair of sneakers for training and everyday wear.'),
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
        ],
      },
      women: {
        pieces: [
          makePiece('hospital', 'women', 'lab-coat', 'Lab coat', 1700, 'A clean, professional lab coat for clinical and classroom settings.'),
          makePiece('hospital', 'women', 'shirt', 'Shirt', 850, 'A comfortable work shirt made for long shifts and daily care.'),
          makePiece('hospital', 'women', 'trousers', 'Trousers', 1300, 'Practical uniform trousers made for comfort through every shift.'),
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
