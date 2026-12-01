'use client';

import { useEffect } from 'react';
import { lineKey, parseLine, type CartLine } from '../lib/cart';
import { getCart, updateCart } from '../lib/cart-client';

export default function PaidCartSync({ id }: { id:string }) {
  useEffect(()=>{
    try {
      const pending=JSON.parse(sessionStorage.getItem('uniform-payment-order') ?? 'null');
      if (pending?.id!==id || !Array.isArray(pending.lines)) return;
      const paid=new Map<string,number>();
      pending.lines.map(parseLine).forEach((line:CartLine|null)=>{if(line) paid.set(lineKey(line),line.quantity);});
      updateCart(getCart().flatMap(line=>{
        const quantity=line.quantity-(paid.get(lineKey(line)) ?? 0);
        return quantity>0?[{...line,quantity}]:[];
      }));
      sessionStorage.removeItem('uniform-payment-order');
    } catch {}
  },[id]);
  return null;
}
