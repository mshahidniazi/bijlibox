import CheckoutForm from "@/components/CheckoutForm";
import { getUser } from "@/lib/auth";
export const metadata = { title: "Checkout" };
export default async function Checkout() {
  return <div className="wrap py-8"><h1 className="h-page mb-6">Checkout</h1><CheckoutForm user={await getUser()} /></div>;
}
