import { prepareOrder, saveOrder } from '../../lib/shop-orders';
import { esewaForm, shopOrigin, startKhalti } from '../../lib/shop-payments';

export const runtime = 'nodejs';
export async function POST(request:Request) {
  const origin=shopOrigin(request);
  const caller=request.headers.get('origin');
  if (request.headers.get('sec-fetch-site')==='cross-site' ||
    (caller&&caller!==new URL(request.url).origin&&caller!==origin)) return Response.json({error:'Invalid checkout origin.'},{status:403});
  if (Number(request.headers.get('content-length'))>500000) return Response.json({error:'Order is too large.'},{status:413});
  let raw:unknown;
  try {
    const text=await request.text();
    if (text.length>500000) return Response.json({error:'Order is too large.'},{status:413});
    raw=JSON.parse(text);
  } catch {return Response.json({error:'Invalid checkout request.'},{status:400});}
  const order=prepareOrder(raw);
  if (!order) return Response.json({error:'Check the delivery details, garment options and quantities.'},{status:422});
  if (order.method!=='cod'&&!origin) return Response.json({error:'Sandbox checkout requires the storefront URL.'},{status:503});
  if (order.method==='khalti'&&!process.env.KHALTI_SANDBOX_SECRET) return Response.json({error:'Khalti sandbox merchant credentials are required.'},{status:503});
  try {
    if (order.method==='khalti') {
      const payment=await startKhalti(order,origin!);
      await saveOrder({...order,pidx:payment.pidx});
      return Response.json({id:order.id,redirect:payment.redirect},{status:201});
    }
    await saveOrder(order);
    return Response.json({id:order.id,...(order.method==='esewa'?{form:esewaForm(order,origin!)}:{})},{status:201});
  } catch {
    return Response.json({error:'Checkout is temporarily unavailable. Please try again.'},{status:502});
  }
}
