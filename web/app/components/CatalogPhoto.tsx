import Image from 'next/image';
import type { ShopProduct } from '../../data/shop';

export function hasCatalogPhoto(item:ShopProduct) {
  return /^\/pieces\/(?:school-catalog|catalog)\//.test(item.image);
}

export default function CatalogPhoto({item,sizes}:{item:ShopProduct;sizes:string}) {
  return <Image className="catalog-photo" src={item.image} alt="" width={480} height={480} sizes={sizes}/>;
}
