import ShoppingCart from '../components/ShoppingCart';
export const dynamic = 'force-dynamic';
export default function CheckoutPage() {
  return <ShoppingCart checkout khalti={Boolean(process.env.KHALTI_SANDBOX_SECRET && process.env.SHOP_ORIGIN)} />;
}
