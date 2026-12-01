export const suppliedPieces = {
  college: {
    men: [
      ['sky-shirt','Sky college shirt',1250],['blazer','College blazer',3150],['maroon-vest','Maroon vest',1450],
      ['navy-trousers','Navy trousers',1550],['grey-trousers','Grey trousers',1500],['derby-shoes','Derby shoes',2450],
    ],
    women: [
      ['sky-shirt','Sky college shirt',1250],['blazer','College blazer',3150],['maroon-cardigan','Maroon cardigan',1650],
      ['navy-trousers','Navy trousers',1550],['pleated-skirt','Pleated skirt',1450],['formal-shoes','Formal shoes',2250],
    ],
  },
  hospital: {
    men: [
      ['white-lab-coat','White lab coat',2450],['navy-scrub-top','Navy scrub top',1450],['sage-ot-tunic','Sage OT tunic',1550],
      ['clinical-trousers','Clinical trousers',1550],['navy-scrub-pant','Navy scrub pant',1350],['ward-shoes','Ward shoes',2300],
    ],
    women: [
      ['sky-scrub-top','Sky scrub top',1350],['piped-tunic','Piped tunic',1550],['ward-jacket','Ward jacket',1850],
      ['sky-scrub-pant','Sky scrub pant',1300],['white-utility-pant','White utility pant',1400],['nursing-clogs','Nursing clogs',1950],
    ],
  },
} as const;

export type SuppliedCategory = keyof typeof suppliedPieces;
