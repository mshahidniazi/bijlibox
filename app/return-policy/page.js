import Info from "@/components/Info";
import { SITE, money } from "@/lib/config";
export const metadata = { title: "Return & Refund Policy" };
export default function Page() {
  return <Info title="Return & Refund Policy" intro={"Changed your mind or received a faulty item?"} sections={[
    ["Eligibility", "Request a return within 7 days of delivery. Items must be unused, complete and in original packaging."],
    ["Not returnable", "In-ear products that have been opened cannot be returned for hygiene reasons unless they are faulty."],
    ["Refund process", "Contact support with your order number. After inspection, refunds are issued within 5–7 working days."],
  ]} />;
}
