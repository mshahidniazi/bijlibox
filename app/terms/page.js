import Info from "@/components/Info";
import { SITE, money } from "@/lib/config";
export const metadata = { title: "Terms & Conditions" };
export default function Page() {
  return <Info title="Terms & Conditions" intro={"Rules for using this website."} sections={[
    ["Using the website", "Provide accurate information and keep your account password private."],
    ["Prices and availability", "Prices are in Pakistani Rupees. Stock is reserved when an order is placed. We may cancel orders affected by clear pricing errors."],
    ["Payments", "Manual transfers are verified before dispatch. Card payment on this demo site is simulated."],
    ["Coupons", "One coupon per order, subject to its minimum subtotal."],
  ]} />;
}
