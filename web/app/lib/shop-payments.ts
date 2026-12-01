import { createHmac } from 'node:crypto';
import type { Order } from './shop-orders';

const khaltiApi = 'https://dev.khalti.com/api/v2/epayment';
const esewaMerchant = 'EPAYTEST';
const esewaSecret = '8gBm/:&EnhH.1/q';
const esewaStatus = 'https://rc.esewa.com.np/api/epay/transaction/status/';

export function shopOrigin(request:Request) {
  const configured=process.env.SHOP_ORIGIN;
  if (configured) return new URL(configured).origin;
  const url=new URL(request.url);
  const browserHost=request.headers.get('host');
  if (browserHost && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(browserHost)) {
    return 'http://'+browserHost;
  }
  return ['localhost','127.0.0.1','[::1]'].includes(url.hostname) ? url.origin : null;
}
function callback(origin:string,order:Order) {
  return origin+'/api/shop-payment?id='+encodeURIComponent(order.id);
}
export function esewaForm(order:Order,origin:string) {
  const total=String(order.total);
  const message=`total_amount=${total},transaction_uuid=${order.id},product_code=${esewaMerchant}`;
  return {action:'https://rc-epay.esewa.com.np/api/epay/main/v2/form',fields:{
    amount:total,tax_amount:'0',total_amount:total,transaction_uuid:order.id,product_code:esewaMerchant,
    product_service_charge:'0',product_delivery_charge:'0',success_url:callback(origin,order),
    failure_url:origin+'/order-status?id='+encodeURIComponent(order.id),
    signed_field_names:'total_amount,transaction_uuid,product_code',
    signature:createHmac('sha256',esewaSecret).update(message).digest('base64'),
  }};
}
async function callKhalti(endpoint:'initiate'|'lookup',fields:object) {
  const secret=process.env.KHALTI_SANDBOX_SECRET;
  if (!secret) throw new Error('Khalti sandbox credentials are missing.');
  const response=await fetch(`${khaltiApi}/${endpoint}/`,{
    method:'POST',headers:{Authorization:'Key '+secret,'Content-Type':'application/json'},
    body:JSON.stringify(fields),signal:AbortSignal.timeout(10000),cache:'no-store',
  });
  if (!response.ok) throw new Error('Khalti could not process the payment request.');
  return await response.json();
}
export async function startKhalti(order:Order,origin:string) {
  const data=await callKhalti('initiate',{
    return_url:callback(origin,order),website_url:origin,amount:order.total*100,
    purchase_order_id:order.id,purchase_order_name:'Uniform World order',
  });
  const redirect=new URL(data.payment_url);
  if (typeof data.pidx !== 'string' || redirect.protocol !== 'https:' ||
    !['test-pay.khalti.com','pay.khalti.com','dev.khalti.com'].includes(redirect.hostname)) throw new Error('Invalid Khalti response.');
  return {pidx:data.pidx,redirect:redirect.href};
}
export async function verifyShopPayment(order:Order,callbackPidx:string|null):Promise<string|null> {
  if (order.method==='khalti'&&order.pidx&&callbackPidx===order.pidx) {
    const result=await callKhalti('lookup',{pidx:order.pidx});
    return result.status==='Completed' && result.pidx===order.pidx && result.total_amount===order.total*100 &&
      typeof result.transaction_id==='string' && result.transaction_id ? result.transaction_id : null;
  }
  if (order.method==='esewa') {
    const url=new URL(esewaStatus);
    url.search=new URLSearchParams({product_code:esewaMerchant,total_amount:String(order.total),transaction_uuid:order.id}).toString();
    const result=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!result.ok) return null;
    const data=await result.json();
    return data.status==='COMPLETE' && data.transaction_uuid===order.id && data.product_code===esewaMerchant &&
      Number(String(data.total_amount).replaceAll(',',''))===order.total && typeof data.ref_id==='string' && data.ref_id ? data.ref_id : null;
  }
  return null;
}
