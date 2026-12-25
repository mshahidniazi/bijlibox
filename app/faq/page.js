import { readDb } from "@/lib/db";
import OpenChat from "@/components/OpenChat";
export const metadata = { title: "FAQ" };
export default function Faq() {
  return (
    <div className="wrap max-w-3xl! py-10"><h1 className="h-page mb-6">Frequently Asked Questions</h1>
      {readDb().faqs.map((f) => <details key={f.id} className="card mb-3 p-4"><summary className="cursor-pointer font-semibold text-navy">{f.question}</summary><p className="mt-2 text-sm">{f.answer}</p></details>)}
      <OpenChat className="btn-primary mt-4">Ask the assistant</OpenChat></div>
  );
}
