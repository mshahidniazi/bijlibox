import Info from "@/components/Info";
import { SITE, money } from "@/lib/config";
export const metadata = { title: "Warranty Policy" };
export default function Page() {
  return <Info title="Warranty Policy" intro={"Protection against manufacturing defects."} sections={[
    ["Coverage", "Products carry a 12 month warranty unless the product page states otherwise."],
    ["Exclusions", "Physical damage, liquid damage beyond the stated rating, unauthorised repairs and normal wear are not covered."],
    ["How to claim", `Email ${SITE.email} with your order number and a description of the fault. We will confirm the next steps.`],
  ]} />;
}
