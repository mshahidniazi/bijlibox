import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import { getUser } from "@/lib/auth";
import { SITE } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata = {
  title: { default: `${SITE.name} – ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Shop earbuds, headphones, speakers, smart watches and power banks in Pakistan.",
  authors: [{ name: SITE.author }],
};

export default async function RootLayout({ children }) {
  const user = await getUser();
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers>
          <Header user={user} />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <Chatbot />
        </Providers>
      </body>
    </html>
  );
}
