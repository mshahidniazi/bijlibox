import Info from "@/components/Info";
import { SITE, money } from "@/lib/config";
export const metadata = { title: "About Us" };
export default function Page() {
  return <Info title="About Us" intro={`${SITE.name} – ${SITE.tagline}`} sections={[
    ["Who we are", `${SITE.name} is an online electronics store based in ${SITE.location}, focused on audio, wearables and charging essentials.`],
    ["Our mission", "To make choosing everyday tech simple, with honest specifications, fair prices and helpful guidance."],
    ["Our vision", "To be a trusted place in Pakistan to discover technology and experience more."],
    ["About this project", `This website is a portfolio project designed and developed by ${SITE.author}. Products and brands shown are sample data.`],
  ]} />;
}
