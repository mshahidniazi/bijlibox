// End-to-end API test. Start the server first (npm run dev or npm start), then: npm test
// It creates sample orders and records; run `npm run reset-data` afterwards for a clean store.
const BASE = process.env.BASE_URL || "http://localhost:3000";
let passed = 0, failed = 0;
const check = (name, ok, extra = "") => { ok ? passed++ : failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : "  " + extra}`); };

function client() {
  let cookie = "";
  return async (path, method = "GET", data) => {
    const res = await fetch(BASE + path, { method, redirect: "manual", headers: { cookie, "x-forwarded-for": "test-" + Math.random(), ...(data ? { "content-type": "application/json" } : {}) }, body: data ? JSON.stringify(data) : undefined });
    const set = res.headers.getSetCookie()[0];
    if (set) cookie = set.split(";")[0];
    const text = await res.text();
    let json = {};
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, json, text };
  };
}

const guest = client(), user = client(), admin = client();
const stamp = Date.now();
const email = `test${stamp}@example.com`;

for (const p of ["/", "/shop", "/categories", "/categories/headphones", "/products/sonic-x", "/search?q=watch", "/wishlist", "/cart", "/compare?a=sonic-x&b=sonic-air", "/login", "/register", "/forgot-password", "/track", "/checkout", "/payment", "/about", "/contact", "/faq", "/shipping-policy", "/return-policy", "/warranty-policy", "/privacy-policy", "/terms"]) {
  const r = await guest(p);
  check(`page ${p}`, r.status === 200, r.status);
}
check("unknown product is 404", (await guest("/products/nope")).text.includes("Page not found"));
for (const p of ["/account", "/admin", "/admin/orders"]) {
  const r = await guest(p);
  check(`guest is redirected from ${p}`, r.status === 307 || /NEXT_REDIRECT|url=\/login/.test(r.text), r.status);
}

// Accounts
let r = await user("/api/auth/register", "POST", { name: "Test User", phone: "03001234567", email, password: "password123" });
check("register", r.status === 200, r.text);
check("duplicate email rejected", (await guest("/api/auth/register", "POST", { name: "x", phone: "03001234567", email, password: "password123" })).status === 409);
check("wrong password rejected", (await guest("/api/auth/login", "POST", { email, password: "nope-nope" })).status === 401);
check("profile update", (await user("/api/account", "PATCH", { action: "profile", name: "Test Person", phone: "03001234567" })).status === 200);
check("add address", (await user("/api/account", "PATCH", { action: "addAddress", address: "1 Test Road", city: "Lahore" })).status === 200);

// Cart pricing
const before = (await guest("/api/products?ids=p1")).json.products[0];
r = await guest("/api/quote", "POST", { items: [{ id: "p1", qty: 2, price: 1 }], coupon: "bijli10" });
check("server calculates price and coupon", r.json.subtotal === before.price * 2 && r.json.discount === Math.round(before.price * 2 * 0.1) && r.json.shipping === 0, r.text);
check("bad coupon reported", !!(await guest("/api/quote", "POST", { items: [{ id: "p1", qty: 1 }], coupon: "FAKE" })).json.couponError);

// Orders
const customer = { name: "Test Person", email, phone: "03001234567", address: "1 Test Road", city: "Lahore" };
r = await user("/api/orders", "POST", { customer, items: [{ id: "p1", qty: 2 }], coupon: "BIJLI10", payment: "cod" });
check("place COD order", r.status === 200, r.text);
const order = r.json;
check("stock reduced", (await guest("/api/products?ids=p1")).json.products[0].stock === before.stock - 2);
check("confirmation page", (await guest(`/order-confirmation/${order.id}?key=${order.key}`)).text.includes("Order placed successfully"));
check("confirmation needs secret key", (await guest(`/order-confirmation/${order.id}?key=wrong`)).text.includes("Page not found"));
check("order in history", (await user("/account/orders")).text.includes(order.id));
check("order details page", (await user(`/account/orders/${order.id}`)).status === 200);
check("manual payment needs reference", (await guest("/api/orders", "POST", { customer, items: [{ id: "p1", qty: 1 }], payment: "jazzcash" })).status === 400);
check("out of stock blocked", (await guest("/api/orders", "POST", { customer, items: [{ id: "p13", qty: 1 }], payment: "cod" })).status === 409);
check("tracking with phone", (await guest("/api/track", "POST", { orderId: order.id, contact: "+92 300 1234567" })).json.order?.status === "pending");
check("tracking rejects wrong contact", (await guest("/api/track", "POST", { orderId: order.id, contact: "03009999999" })).status === 404);

// Chatbot
const chat = async (message, context) => (await guest("/api/chat", "POST", { message, context })).json;
r = await chat("earbuds under Rs. 5,000");
check("chat budget finder", r.products?.length > 0 && r.products.every((p) => p.price <= 5000), JSON.stringify(r));
r = await chat("compare Sonic X and Sonic Air");
check("chat comparison", r.products?.length === 2 && r.text.includes("Battery"));
check("chat gaming recommendation", (await chat("best headphones for gaming")).products?.some((p) => p.slug.startsWith("raptor")));
check("chat noise cancellation", (await chat("which earbuds have noise cancellation?")).products?.some((p) => p.slug === "volt-buds-anc"));
check("chat return policy", (await chat("what is your return policy?")).text?.includes("7 days"));
check("chat warranty", (await chat("warranty claim")).text?.includes("12 month"));
r = await chat("track my order");
r = await chat(order.id, r.context);
check("chat asks to verify", /phone number or email/.test(r.text), r.text);
r = await chat("03001234567", r.context);
check("chat shows status after verification", r.text?.includes("PENDING"), r.text);
check("chat fallback", /not sure/.test((await chat("what is the meaning of life")).text));

// Password reset, reviews, contact
check("review submitted", (await user("/api/reviews", "POST", { productId: "p1", rating: 5, comment: "Test review" })).status === 200);
check("contact form", (await guest("/api/contact", "POST", { name: "A", email, message: "Hello" })).status === 200);
r = await guest("/api/auth/forgot", "POST", { email });
check("forgot password accepted", r.status === 200);
if (r.json.demoCode) {
  check("reset with code", (await guest("/api/auth/reset", "POST", { email, code: r.json.demoCode, password: "newpassword1" })).status === 200);
  check("login with new password", (await user("/api/auth/login", "POST", { email, password: "newpassword1" })).status === 200);
}

// Admin
check("customer cannot use admin API", (await user("/api/admin/products", "POST", {})).status === 403);
r = await admin("/api/auth/login", "POST", { email: process.env.ADMIN_EMAIL || "admin@bijlibox.online", password: process.env.ADMIN_PASSWORD || "Admin@12345" });
check("admin login", r.status === 200, r.text);
for (const s of ["", "/products", "/categories", "/inventory", "/orders", "/customers", "/payments", "/coupons", "/reviews", "/banners", "/chatbot", "/reports"]) {
  const page = await admin("/admin" + s);
  check(`admin page /admin${s}`, page.status === 200 && page.text.includes(s ? "Management" : "Admin Dashboard") || (s === "/reports" && page.text.includes("Analytics")), page.status);
}
const product = { name: `Test Item ${stamp}`, brand: "Test", category: "accessories", price: 100, stock: 3, description: "Temporary" };
check("admin adds product", (await admin("/api/admin/products", "POST", product)).status === 200);
const made = (await admin(`/api/products?q=${stamp}`)).json.products[0];
check("admin edits product", (await admin("/api/admin/products", "PATCH", { id: made.id, price: 150 })).status === 200);
check("admin updates stock", (await admin("/api/admin/inventory", "PATCH", { id: made.id, stock: 9 })).status === 200);
check("admin deletes product", (await admin("/api/admin/products", "DELETE", { id: made.id })).status === 200);
const code = "T" + stamp;
check("admin adds coupon", (await admin("/api/admin/coupons", "POST", { code, type: "flat", value: 50 })).status === 200);
check("admin adds category", (await admin("/api/admin/categories", "POST", { name: `Cat ${stamp}` })).status === 200);
check("admin deletes category", (await admin("/api/admin/categories", "DELETE", { id: `cat-${stamp}` })).status === 200);
check("admin adds banner", (await admin("/api/admin/banners", "POST", { title: "Test banner" })).status === 200);
check("admin adds chatbot answer", (await admin("/api/admin/faqs", "POST", { question: "Zebra?", keywords: `zebra${stamp}`, answer: "Zebra answer" })).status === 200);
check("chatbot uses new answer", (await chat(`zebra${stamp}`)).text === "Zebra answer");
check("admin ships order", (await admin("/api/admin/orders", "PATCH", { id: order.id, status: "shipped" })).status === 200);
check("cannot cancel shipped order", (await user("/api/orders", "DELETE", { id: order.id })).status === 400);
check("admin delivers order", (await admin("/api/admin/orders", "PATCH", { id: order.id, status: "delivered" })).status === 200);
check("COD marked paid on delivery", (await guest("/api/track", "POST", { orderId: order.id, contact: email })).json.order?.payment === "paid");
r = await user("/api/orders", "POST", { customer, items: [{ id: "p2", qty: 1 }], payment: "card" });
check("customer cancels pending order", (await user("/api/orders", "DELETE", { id: r.json.id })).status === 200);
check("sign out", (await user("/api/auth/logout", "POST")).status === 200 && (await user("/api/account", "PATCH", {})).status === 401);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
