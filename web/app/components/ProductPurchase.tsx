'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { garmentColor, getProduct, palette, sizes } from '../../data/shop';
import { addToCart } from '../lib/cart-client';

export default function ProductPurchase({ id, compact = false }: { id:string; compact?:boolean }) {
  const product = getProduct(id);
  const router = useRouter();
  const [size,setSize] = useState('M');
  const [color,setColor] = useState(product ? garmentColor(product) : '#243752');
  const [added,setAdded] = useState(false);
  if (!product) return null;
  function add(buy:boolean) {
    addToCart([{id,size,color,quantity:1}]);
    setAdded(true);
    if (buy) router.push('/checkout');
  }
  return <div className="product-purchase">
    <div className="shop-actions">
      <label>Size <select value={size} onChange={event=>setSize(event.target.value)}>{sizes.map(value=><option key={value}>{value}</option>)}</select></label>
      {!compact && <label>Colour <select value={color} onChange={event=>setColor(event.target.value)}>
        {!palette.some(([,value])=>value===color) && <option value={color}>Default</option>}
        {palette.map(([name,value])=><option key={value} value={value}>{name}</option>)}
      </select></label>}
    </div>
    <div className="shop-actions">
      <button type="button" className="shop-primary" onClick={()=>add(false)}>Add to cart</button>
      <button type="button" onClick={()=>add(true)}>Buy now</button>
    </div>
    {added && <p role="status">Added to cart.</p>}
  </div>;
}
