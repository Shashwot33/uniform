import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder, isPaid } from '../lib/shop-orders';
import { money } from '../../data/shop';
import PaidCartSync from '../components/PaidCartSync';

export const dynamic = 'force-dynamic';
export default async function OrderStatus({searchParams}:{searchParams:Promise<{id?:string}>}) {
  const {id}=await searchParams;
  const order=id ? await getOrder(id):null;
  if (!order) notFound();
  const paid=await isPaid(order);
  return <div className="page-wrap shop-page">
    {paid && <PaidCartSync id={order.id} />}
    <p className="eyebrow">Uniform World order</p>
    <h1 className="display-heading">{paid ? 'Sandbox payment verified' : order.method==='cod' ? 'Order received' : 'Payment pending'}</h1>
    <p>Order reference <strong>{order.id}</strong></p>
    <p>{money(order.total)} · {order.method==='cod' ? 'Cash on delivery' : order.method==='esewa' ? 'eSewa sandbox' : 'Khalti sandbox'}</p>
    {order.method!=='cod'&&!paid && <p><Link className="text-link" href={'/api/shop-payment?id='+order.id+(order.pidx?'&pidx='+encodeURIComponent(order.pidx):'')}>Check payment status</Link></p>}
    <Link className="shop-primary" href="/categories">Continue exploring</Link>
  </div>;
}
