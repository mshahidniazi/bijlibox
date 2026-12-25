import Link from "next/link";
import { notFound } from "next/navigation";
import Crud from "@/components/admin/Crud";
import { Table, Stat, Bars } from "@/components/admin/Ui";
import { Select, ActionButton, StockInput } from "@/components/admin/Actions";
import { Badge } from "@/components/Status";
import CsvButton from "@/components/admin/CsvButton";
import { readDb } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { stats } from "@/lib/stats";
import { money, fmtDate, ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/config";

const TITLES = { products: "Product Management", categories: "Category Management", inventory: "Inventory Management", orders: "Order Management", customers: "Customer Management", payments: "Payment Management", coupons: "Coupon Management", reviews: "Review Management", banners: "Banner Management", chatbot: "AI Chatbot Management", reports: "Reports & Analytics" };
const ICONS = ["earbuds", "wired", "headphones", "speaker", "watch", "gaming", "powerbank", "accessory"];
const active = { name: "active", label: "Active", type: "checkbox" };

function views(db, me) {
  return {
    products: () => <Crud resource="products" noun="product" rows={db.products.map((p) => ({ ...p, priceText: money(p.price) }))}
      columns={[["name", "Name"], ["brand", "Brand"], ["category", "Category"], ["priceText", "Price"], ["stock", "Stock"], ["active", "Active"]]}
      fields={[{ name: "name", label: "Name" }, { name: "brand", label: "Brand" }, { name: "category", label: "Category", type: "select", options: db.categories.map((c) => [c.slug, c.name]) },
        { name: "price", label: "Price (Rs.)", type: "number" }, { name: "oldPrice", label: "Old price (Rs.)", type: "number" }, { name: "stock", label: "Stock", type: "number", default: 0 },
        { name: "battery", label: "Battery / capacity" }, { name: "warranty", label: "Warranty", default: "12 months" }, { name: "color", label: "Illustration colour", type: "color", default: "#1d2939" }, { name: "image", label: "Photo (optional)", type: "image" },
        { name: "features", label: "Features (comma separated)", wide: true }, { name: "tags", label: "Chatbot tags (e.g. gaming gift travel)", wide: true },
        { name: "flags", label: "Show on home page as", type: "multi", options: ["featured", "trending", "new", "bestseller"], wide: true }, { name: "description", label: "Description", type: "textarea", wide: true }, active]} />,
    categories: () => <Crud resource="categories" noun="category" idKey="slug" rows={db.categories.map((c) => ({ ...c, count: db.products.filter((p) => p.category === c.slug).length }))}
      columns={[["name", "Name"], ["description", "Description"], ["count", "Products"]]}
      fields={[{ name: "name", label: "Name" }, { name: "icon", label: "Icon", type: "select", options: ICONS.map((i) => [i, i]) }, { name: "description", label: "Description", wide: true }]} />,
    inventory: () => <Table head={["Product", "Availability", "Stock"]} rows={[...db.products].sort((a, b) => a.stock - b.stock).map((p) => [p.name,
      <span className={`badge ${p.stock === 0 ? "bg-red-100 text-red-700" : p.stock <= 5 ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>{p.stock === 0 ? "Out of stock" : p.stock <= 5 ? "Low stock" : "In stock"}</span>,
      <StockInput key={p.stock} id={p.id} stock={p.stock} />])} />,
    orders: () => <Table head={["Order", "Customer", "Items", "Total", "Status"]} rows={db.orders.map((o) => [
      <><Link className="font-semibold text-brand" href={`/order-confirmation/${o.id}?key=${o.key}`}>{o.id}</Link><span className="block text-xs text-muted">{fmtDate(o.createdAt)}</span></>,
      <>{o.customer.name}<span className="block text-xs text-muted">{o.customer.phone}<br />{o.customer.address}, {o.customer.city}</span></>,
      o.items.map((i) => `${i.name} × ${i.qty}`).join(", "), money(o.total),
      o.status === "cancelled" ? <Badge value="cancelled" /> : <Select resource="orders" id={o.id} field="status" value={o.status} options={[...ORDER_STATUSES, "cancelled"]} />])} />,
    payments: () => <Table head={["Order", "Method", "Reference", "Amount", "Payment status"]} rows={db.orders.map((o) => [o.id, o.payment.label, o.payment.reference || "—", money(o.total),
      <Select resource="orders" id={o.id} field="paymentStatus" value={o.payment.status} options={PAYMENT_STATUSES} />])} />,
    customers: () => <Table head={["Name", "Email", "Phone", "Orders", "Spent", "Joined", ""]} rows={db.users.map((u) => {
      const mine = db.orders.filter((o) => o.userId === u.id && o.status !== "cancelled");
      return [<>{u.name} {u.role === "admin" && <Badge value="admin" />}</>, u.email, u.phone || "—", mine.length, money(mine.reduce((s, o) => s + o.total, 0)), fmtDate(u.createdAt),
        u.id !== me.id && <ActionButton resource="customers" data={{ id: u.id, blocked: !u.blocked }}>{u.blocked ? "Unblock" : "Block"}</ActionButton>];
    })} />,
    coupons: () => <Crud resource="coupons" noun="coupon" rows={db.coupons} columns={[["code", "Code"], ["type", "Type"], ["value", "Value"], ["minSubtotal", "Min. subtotal"], ["active", "Active"]]}
      fields={[{ name: "code", label: "Code" }, { name: "type", label: "Type", type: "select", options: [["percent", "Percent"], ["flat", "Flat amount"]] }, { name: "value", label: "Value", type: "number" }, { name: "minSubtotal", label: "Minimum subtotal", type: "number", default: 0 }, active]} />,
    reviews: () => <Table head={["Product", "Customer", "Rating", "Comment", "Actions"]} rows={db.reviews.map((r) => [db.products.find((p) => p.id === r.productId)?.name || "Removed", r.name, "★".repeat(r.rating), r.comment,
      <div className="flex gap-2"><ActionButton resource="reviews" data={{ id: r.id, approved: !r.approved }}>{r.approved ? "Hide" : "Approve"}</ActionButton><ActionButton resource="reviews" method="DELETE" data={{ id: r.id }}>Delete</ActionButton></div>])} />,
    banners: () => <Crud resource="banners" noun="banner" rows={db.banners} columns={[["title", "Title"], ["highlight", "Highlight"], ["href", "Link"], ["active", "Active"]]}
      fields={[{ name: "title", label: "Title" }, { name: "highlight", label: "Highlight line" }, { name: "cta", label: "Button text" }, { name: "href", label: "Button link", default: "/shop" }, { name: "text", label: "Text", wide: true }, active]} />,
    chatbot: () => <div className="space-y-5">
      <p className="card p-4 text-sm">The assistant answers from live products (use product <b>tags</b> to steer recommendations) and the knowledge below. Gemini fallback: <b>{process.env.GEMINI_API_KEY ? "enabled" : "off (set GEMINI_API_KEY)"}</b>.</p>
      <Crud resource="faqs" noun="answer" rows={db.faqs} columns={[["question", "Question"], ["keywords", "Keywords"], ["answer", "Answer"]]}
        fields={[{ name: "question", label: "Question", wide: true }, { name: "keywords", label: "Keywords (space separated)", wide: true }, { name: "answer", label: "Answer", type: "textarea", wide: true }]} />
      <h2 className="text-xl font-bold">Unanswered questions</h2>
      <Table head={["Question", "Date"]} rows={(db.chatLog || []).map((c) => [c.question, fmtDate(c.at)])} />
    </div>,
    reports: () => {
      const s = stats(db);
      return <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Sales" value={money(s.sales)} /><Stat label="Revenue" value={money(s.revenue)} /><Stat label="Average order" value={money(s.average)} /><Stat label="Units sold" value={s.units} /></div>
        <CsvButton rows={[["Order", "Date", "Customer", "City", "Total", "Status", "Payment"], ...db.orders.map((o) => [o.id, o.createdAt.slice(0, 10), o.customer.name, o.customer.city, o.total, o.status, o.payment.status])]} />
        <div className="grid gap-4 lg:grid-cols-2"><Bars title="Sales by day" data={s.byDay} format={money} /><Bars title="Top products (units)" data={s.byProduct} /><Bars title="Sales by category" data={s.byCategory} format={money} /><Bars title="Orders by status" data={s.byStatus} /></div>
      </div>;
    },
  };
}

export default async function Section({ params }) {
  const me = await getUser();
  // The layout redirects, but each page checks too so no data is rendered for other visitors.
  if (me?.role !== "admin") return null;
  const { section } = await params;
  if (!Object.hasOwn(TITLES, section)) notFound();
  return <><h1 className="h-page mb-5">{TITLES[section]}</h1>{views(readDb(), me)[section]()}</>;
}
