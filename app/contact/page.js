import ContactForm from "@/components/ContactForm";
import { SITE } from "@/lib/config";
export const metadata = { title: "Contact Us" };
export default function Contact() {
  return (
    <div className="wrap py-10"><h1 className="h-page mb-6">Contact Us</h1>
      <div className="grid gap-6 md:grid-cols-2"><ContactForm />
        <div className="card h-fit space-y-3 p-5"><p><b>Phone:</b> <a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a></p><p><b>Email:</b> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p><p><b>Location:</b> {SITE.location}</p>
          <a className="btn bg-ok text-white" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp support</a></div></div></div>
  );
}
