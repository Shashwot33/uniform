import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { getProduct } from '../../data/shop';
import { parseLine, type CartLine } from './cart';

export type PaymentMethod = 'cod' | 'esewa' | 'khalti';
export type Order = {
  id:string; createdAt:string; method:PaymentMethod; total:number; pidx?:string;
  customer:{name:string;phone:string;address:string};
  items:(CartLine & {name:string;price:number})[];
};
export function orderDirectory() {
  const configured=process.env.SHOP_ORDER_DIR;
  return configured ? path.resolve(/* turbopackIgnore: true */ configured) : path.join(process.cwd(),'.uniform-orders');
}
const isId = (id:string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
const file = (id:string) => path.join(orderDirectory(),id + '.json');

export function prepareOrder(raw:unknown):Order | null {
  if (!raw || typeof raw !== 'object') return null;
  const input = raw as Record<string,unknown>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const address = typeof input.address === 'string' ? input.address.trim() : '';
  const method = input.method;
  if (name.length<2||name.length>120||address.length<8||address.length>600||
    phone.length>32||!/^\+?[\d ()-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||
    (method!=='cod'&&method!=='esewa'&&method!=='khalti')||
    !Array.isArray(input.lines)||input.lines.length<1||input.lines.length>40) return null;
  const parsed=input.lines.map(parseLine);
  if (parsed.some(line=>!line)) return null;
  const items=(parsed as CartLine[]).map(line=>{const item=getProduct(line.id)!;return {...line,name:item.name,price:item.price};});
  return {id:randomUUID(),createdAt:new Date().toISOString(),customer:{name,phone,address},method,items,total:items.reduce((sum,item)=>sum+item.price*item.quantity,0)};
}
export async function saveOrder(order:Order) {
  await mkdir(orderDirectory(),{recursive:true,mode:0o700});
  await writeFile(file(order.id),JSON.stringify(order),{flag:'wx',mode:0o600});
}
export async function getOrder(id:string):Promise<Order|null> {
  if (!isId(id)) return null;
  try { return JSON.parse(await readFile(file(id),'utf8')) as Order; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
export async function markPaid(order:Order,reference:string) {
  try { await writeFile(path.join(orderDirectory(),order.id+'.paid'),JSON.stringify({reference,verifiedAt:new Date().toISOString()}),{flag:'wx',mode:0o600}); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error; }
}
export async function isPaid(order:Order) {
  try { await readFile(path.join(orderDirectory(),order.id+'.paid')); return true; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
}
