import { getOrder, isPaid, markPaid } from '../../lib/shop-orders';
import { verifyShopPayment } from '../../lib/shop-payments';

export const runtime = 'nodejs';
export async function GET(request:Request) {
  const url=new URL(request.url);
  const id=url.searchParams.get('id')||'';
  const order=await getOrder(id);
  if (!order) return new Response('Order not found',{status:404});
  if (!(await isPaid(order))) {
    try {
      const reference=await verifyShopPayment(order,url.searchParams.get('pidx'));
      if (reference) await markPaid(order,reference);
    } catch { /* Keep the order pending if the provider cannot confirm it. */ }
  }
  return new Response(null,{status:303,headers:{Location:'/order-status?id='+encodeURIComponent(id),'Cache-Control':'no-store'}});
}
