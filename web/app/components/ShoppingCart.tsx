'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { getProduct, money } from '../../data/shop';
import { lineKey, maxQuantity, subtotal } from '../lib/cart';
import { updateCart, useCart } from '../lib/cart-client';
import GarmentArt from './GarmentArt';
import CatalogPhoto, { hasCatalogPhoto } from './CatalogPhoto';

type CheckoutResult = { id?:string; error?:string; redirect?:string; form?:{ action:string; fields:Record<string,string> }};
export default function ShoppingCart({ checkout = false, khalti = false }: { checkout?:boolean; khalti?:boolean }) {
  const lines = useCart();
  const [pending,setPending] = useState(false);
  const [error,setError] = useState('');
  async function placeOrder(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/shop-order',{ method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...fields,lines}) });
      const result:CheckoutResult = await response.json();
      if (!response.ok || !result.id) throw new Error(result.error ?? 'Order could not be saved.');
      if (result.redirect || result.form) {
        try { sessionStorage.setItem('uniform-payment-order',JSON.stringify({id:result.id,lines})); } catch {}
      }
      if (result.redirect) { window.location.assign(result.redirect); return; }
      if (result.form) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = result.form.action;
        for (const [name,value] of Object.entries(result.form.fields)) {
          const input = document.createElement('input'); input.type='hidden'; input.name=name; input.value=value; form.append(input);
        }
        document.body.append(form); form.submit(); return;
      }
      updateCart([]);
      window.location.assign('/order-status?id='+encodeURIComponent(result.id));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Order could not be placed.');
      setPending(false);
    }
  }
  return <div className="page-wrap shop-page">
    <h1 className="display-heading">{checkout ? 'Checkout' : 'Your cart'}</h1>
    {!lines.length ? <p>Your cart is empty. <Link className="text-link" href="/categories">Explore uniforms</Link></p> : <div className="checkout-grid">
      <div className="cart-items">
        {lines.map(line=>{
          const item=getProduct(line.id)!;
          const key=lineKey(line);
          return <article className="cart-item" key={key}>
            <div className="cart-art">{hasCatalogPhoto(item) ? <CatalogPhoto item={item} sizes="76px"/> : <GarmentArt kind={item.garment} color={line.color}/>}</div>
            <div><Link href={`/categories/${item.id}`}><strong>{item.name}</strong></Link><small>{item.category} · Size {line.size} · {line.color}{line.crest?' · With crest':''}</small><small>Made to order · {money(item.price)} each</small>
              <div className="shop-actions"><label>Qty <input aria-label={`Quantity for ${item.name}`} type="number" min="1" max={maxQuantity} value={line.quantity}
                onChange={event=>{const count=event.target.valueAsNumber;if(Number.isInteger(count)&&count>=1&&count<=maxQuantity) updateCart(lines.map(entry=>lineKey(entry)===key?{...entry,quantity:count}:entry));}} /></label>
                <button type="button" onClick={()=>updateCart(lines.filter(entry=>lineKey(entry)!==key))}>Remove</button></div></div>
          </article>;
        })}
      </div>
      <aside className="order-summary">
        <h2>Order total</h2><strong>{money(subtotal(lines))}</strong>
        <p>Made-to-order uniforms. Delivery timing is confirmed with the order.</p>
        {checkout ? <form className="shop-checkout" onSubmit={placeOrder}>
          <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={120}/></label>
          <label>Telephone<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={32}/></label>
          <label>Delivery address<textarea name="address" autoComplete="street-address" required minLength={8} maxLength={600}/></label>
          <label>Payment method<select name="method" defaultValue="cod">
            <option value="cod">Cash on delivery</option><option value="esewa">eSewa (sandbox)</option><option value="khalti" disabled={!khalti}>Khalti (sandbox){khalti?'':' · merchant setup required'}</option>
          </select></label>
          {error && <p role="alert">{error}</p>}
          <button className="shop-primary" type="submit" disabled={pending}>{pending?'Placing order…':'Place order'}</button>
        </form> : <Link className="shop-primary" href="/checkout">Proceed to checkout</Link>}
      </aside>
    </div>}
  </div>;
}
