import Info from "@/components/Info";
import { SITE, money } from "@/lib/config";
export const metadata = { title: "Shipping Policy" };
export default function Page() {
  return <Info title="Shipping Policy" intro={"How and when your order arrives."} sections={[
    ["Standard delivery", `${money(SITE.shippingStandard)}, free on orders of ${money(SITE.freeShippingFrom)} or more. 2–3 working days in Lahore, Karachi and Islamabad; 3–6 working days elsewhere.`],
    ["Express delivery", `${money(SITE.shippingExpress)}. 1–2 working days in major cities.`],
    ["Order processing", "Orders are confirmed and packed within one working day. You can follow progress on the Track Order page."],
  ]} />;
}
