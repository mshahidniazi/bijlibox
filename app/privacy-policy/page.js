import Info from "@/components/Info";
import { SITE, money } from "@/lib/config";
export const metadata = { title: "Privacy Policy" };
export default function Page() {
  return <Info title="Privacy Policy" intro={"What we collect and why."} sections={[
    ["Information we collect", "Your name, email, phone number and delivery address, needed to process orders and accounts. Passwords are stored only as salted hashes."],
    ["How we use it", "To deliver orders, provide support and show your order history. We do not sell personal data."],
    ["Cookies and storage", "One sign-in cookie, plus browser storage for your cart and wishlist. No advertising trackers."],
    ["Chat assistant", "Questions the assistant cannot answer are saved, with emails and long numbers masked, to improve it. If the optional Google Gemini integration is enabled, such questions are also sent to Google."],
    ["Your choices", `Email ${SITE.email} to request access to or deletion of your data.`],
  ]} />;
}
