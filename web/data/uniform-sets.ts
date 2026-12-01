import { getProduct, type ShopProduct } from './shop';

const previewSets = {
  school: [['school','men',['shirt','sweater','blazer','trousers','shoes']],['school','women',['shirt','sweater','blazer','skirt','shoes']]],
  boy: [['school','men',['shirt','sweater','blazer','trousers','shoes']]],
  girl: [['school','women',['shirt','sweater','blazer','skirt','shoes']]],
  college: [['college','women',['tshirt','jacket','track-pants','sneakers']],['college','men',['tshirt','jacket','track-pants','sneakers']]],
  hospital: [['hospital','men',['white-lab-coat','navy-scrub-top','navy-scrub-pant','ward-shoes']],['hospital','women',['sky-scrub-top','ward-jacket','sky-scrub-pant','nursing-clogs']]],
  doctor: [['hospital','men',['white-lab-coat','navy-scrub-top','navy-scrub-pant','ward-shoes']],['hospital','men',['shirt','clinical-trousers','ward-shoes']]],
  nurse: [['hospital','women',['scrub-top','scrub-pants','ward-jacket','nursing-clogs']]],
} as const;

export function previewProducts(collection:string,index:number):ShopProduct[] {
  if (!Object.hasOwn(previewSets,collection)) return [];
  const options=previewSets[collection as keyof typeof previewSets];
  const [category,fit,slugs]=options[index]??options[0];
  return resolve(category,fit,slugs);
}

function resolve(category:string,fit:string,slugs:readonly string[]) {
  return slugs.flatMap(slug=>{
    const piece=getProduct([category,fit,slug].join('/'));
    return piece ? [piece] : [];
  });
}

export function completeUniform(product:ShopProduct) {
  const {category,gender,garment,slug}=product;
  let slugs:readonly string[];
  if(category==='school') {
    slugs=['shirt','blazer',gender==='women'?'skirt':'trousers','shoes'];
  } else if(category==='college') {
    slugs=['tshirt','jacket','track-pants','sneakers'].includes(slug)
      ? ['tshirt','jacket','track-pants','sneakers']
      : ['sky-shirt','blazer','navy-trousers',gender==='women'?'formal-shoes':'derby-shoes'];
  } else {
    slugs=gender==='women'
      ? ['sky-scrub-top','ward-jacket','sky-scrub-pant','nursing-clogs']
      : ['navy-scrub-top','white-lab-coat','navy-scrub-pant','ward-shoes'];
  }
  const slot=(kind:ShopProduct['garment']) =>
    kind==='pants'||kind==='skirt' ? 'bottom' : kind==='shirt'||kind==='scrubs' ? 'top'
      : ['blazer','coat','jacket'].includes(kind) ? 'outer' : kind;
  const items=resolve(category,gender,slugs);
  return [product,...items.filter(item=>slot(item.garment)!==slot(garment))];
}
