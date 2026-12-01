import { catalog, categorySlugs, type CatalogCategorySlug, type CatalogGender } from './catalog';
export type { CatalogCategorySlug, CatalogGender };
export type Garment = 'coat' | 'blazer' | 'shirt' | 'sweater' | 'tie' | 'pants' | 'skirt' | 'shoes' | 'scrubs' | 'jacket';
export const sizes = ['XS','S','M','L','XL','XXL'] as const;
export const palette = [
  ['Navy', '#243752'], ['White', '#f4f0e6'], ['Charcoal', '#474851'], ['Teal', '#33796e'],
  ['Maroon', '#743b4b'], ['Forest', '#355a4b'], ['Sky', '#88acca'], ['Black','#26272e'],
] as const;

export function garmentFor(slug: string): Garment {
  switch (slug) {
    case 'lab-coat': case 'white-lab-coat': return 'coat';
    case 'blazer': case 'sweater': case 'tie': case 'skirt': case 'jacket': return slug;
    case 'trousers': case 'navy-trousers': case 'track-pants': case 'scrub-pants': case 'grey-trousers':
    case 'clinical-trousers': case 'navy-scrub-pant': case 'sky-scrub-pant': case 'white-utility-pant': return 'pants';
    case 'shoes': case 'sneakers': case 'derby-shoes': case 'formal-shoes': case 'ward-shoes': case 'nursing-clogs': return 'shoes';
    case 'scrub-top': case 'sky-scrub-top': case 'navy-scrub-top': case 'sage-ot-tunic': return 'scrubs';
    case 'maroon-cardigan': case 'maroon-vest': return 'sweater';
    case 'pleated-skirt': return 'skirt';
    case 'ward-jacket': return 'jacket';
    default: return 'shirt';
  }
}
export const products = categorySlugs.flatMap(category => (['men','women'] as const).flatMap(gender =>
  catalog[category].genders[gender].pieces.map(piece => ({
    ...piece, category, gender, id: [category,gender,piece.slug].join('/'), garment: garmentFor(piece.slug),
  })),
));
export type ShopProduct = (typeof products)[number];
const productsById = new Map(products.map(product => [product.id, product]));
export const getProduct = (id: string) => productsById.get(id);

export const profiles = [
  { id:'boy', name:'Boy', category:'school', gender:'men', pieces:['shirt','blazer','sweater','trousers','navy-trousers','shoes','tie'], starting:['shirt','trousers','tie','blazer','shoes'] },
  { id:'girl', name:'Girl', category:'school', gender:'women', pieces:['shirt','blazer','sweater','skirt','trousers','navy-trousers','shoes','tie'], starting:['shirt','skirt','tie','blazer','shoes'] },
  { id:'college-men', name:'College men', category:'college', gender:'men', pieces:['tshirt','track-pants','jacket','sneakers'], starting:['tshirt','track-pants','jacket','sneakers'] },
  { id:'college-women', name:'College women', category:'college', gender:'women', pieces:['tshirt','track-pants','jacket','sneakers'], starting:['tshirt','track-pants','jacket','sneakers'] },
  { id:'doctor', name:'Doctor', category:'hospital', gender:'men', pieces:['shirt','trousers','scrub-top','scrub-pants','lab-coat','shoes'], starting:['shirt','trousers','lab-coat','shoes'] },
  { id:'nurse', name:'Nurse', category:'hospital', gender:'women', pieces:['shirt','trousers','scrub-top','scrub-pants','lab-coat','shoes'], starting:['scrub-top','scrub-pants','shoes'] },
] as const satisfies ReadonlyArray<{ id:string; name:string; category:CatalogCategorySlug; gender:CatalogGender; pieces:readonly string[]; starting:readonly string[] }>;
export function garmentColor(product: ShopProduct, schoolColor = '#243752') {
  switch(product.slug) {
    case 'sky-shirt': case 'sky-scrub-top': case 'sky-scrub-pant': return '#88acca';
    case 'navy-scrub-top': case 'navy-scrub-pant': return '#243752';
    case 'maroon-vest': case 'maroon-cardigan': return '#743b4b';
    case 'pleated-skirt': return '#474851';
    case 'ward-shoes': return '#26272e';
    case 'white-utility-pant': return '#f4f0e6';
    case 'sage-ot-tunic': return '#839389';
    case 'blazer': if (product.category==='college') return '#474851'; break;
  }
  switch (product.garment) {
    case 'shirt': case 'coat': return '#f4f0e6';
    case 'pants': return product.slug === 'navy-trousers' ? '#243752' : product.slug === 'scrub-pants' ? '#33796e' : '#474851';
    case 'scrubs': return '#33796e';
    case 'shoes': return product.category === 'hospital' ? '#f4f0e6' : '#26272e';
    default: return schoolColor;
  }
}
export const money = (amount: number) => 'NPR ' + new Intl.NumberFormat('en-NP').format(amount);
