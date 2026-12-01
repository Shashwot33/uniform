'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { garmentColor, money, sizes, type ShopProduct } from '../../data/shop';
import { addToCart } from '../lib/cart-client';
import CatalogPhoto, { hasCatalogPhoto } from './CatalogPhoto';
import GarmentArt from './GarmentArt';

export default function CompleteUniform({pieces}:{pieces:ShopProduct[]}) {
  const router=useRouter();
  const [excluded,setExcluded]=useState<string[]>([]);
  const [chosenSizes,setChosenSizes]=useState<Record<string,string>>({});
  const [notice,setNotice]=useState('');
  const included=pieces.filter(piece=>!excluded.includes(piece.id));
  const total=included.reduce((sum,piece)=>sum+piece.price,0);

  function add(checkout:boolean) {
    addToCart(included.map(piece=>({
      id:piece.id, size:chosenSizes[piece.id]??'M', color:garmentColor(piece), quantity:1,
    })));
    setNotice(included.length+' pieces added to cart.');
    if(checkout) router.push('/checkout');
  }

  return <aside className="complete-uniform" aria-labelledby="complete-uniform-title">
    <h2 id="complete-uniform-title">Complete Uniform</h2>
    <p>Choose the pieces and sizes for your set.</p>
    <ul>
      {pieces.map((piece,index)=>{
        const selected=!excluded.includes(piece.id);
        return <li key={piece.id}>
          <div className="complete-uniform-photo">
            {hasCatalogPhoto(piece) ? <CatalogPhoto item={piece} sizes="54px" /> : <GarmentArt kind={piece.garment} color={garmentColor(piece)} />}
          </div>
          <div>
            {index===0 ? <strong>{piece.name}</strong> : <Link href={`/categories/${piece.id}`}>{piece.name}</Link>}
            <small>{money(piece.price)}</small>
            <label>Size <select aria-label={`Size for ${piece.name}`} value={chosenSizes[piece.id]??'M'} disabled={!selected}
              onChange={event=>setChosenSizes(previous=>({...previous,[piece.id]:event.target.value}))}>
              {sizes.map(size=><option key={size}>{size}</option>)}
            </select></label>
          </div>
          <input type="checkbox" aria-label={`Include ${piece.name}`} checked={selected} onChange={event=>{
            setExcluded(previous=>event.target.checked?previous.filter(id=>id!==piece.id):[...previous,piece.id]);
            setNotice('');
          }}/>
        </li>;
      })}
    </ul>
    <div className="complete-uniform-total" aria-live="polite"><span>{included.length} pieces</span><strong>{money(total)}</strong></div>
    <div className="complete-uniform-actions">
      <button className="shop-primary" type="button" disabled={!included.length} onClick={()=>add(true)}>Checkout set</button>
      <button className="button-line" type="button" disabled={!included.length} onClick={()=>add(false)}>Add set to cart</button>
    </div>
    {notice&&<p role="status">{notice} <Link href="/cart">View cart</Link></p>}
  </aside>;
}
