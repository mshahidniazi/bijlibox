import { hashPassword } from "./password.js";

const categories = [
  ["wireless-earbuds", "Wireless Earbuds", "earbuds", "True wireless freedom with deep bass and clear calls."],
  ["wired-earphones", "Wired Earphones", "wired", "Zero-latency sound that never needs charging."],
  ["headphones", "Headphones", "headphones", "Over-ear comfort and immersive audio."],
  ["bluetooth-speakers", "Bluetooth Speakers", "speaker", "Room-filling sound you can carry."],
  ["smart-watches", "Smart Watches", "watch", "Track fitness and stay connected from your wrist."],
  ["gaming-audio", "Gaming Audio", "gaming", "Hear every footstep with low-latency gear."],
  ["power-banks", "Power Banks", "powerbank", "Keep your devices alive all day."],
  ["accessories", "Accessories", "accessory", "Chargers, cables and everyday essentials."],
];

// name, category, brand, price, oldPrice, stock, colour, battery, features, tags, flags, description
const products = [
  ["AirBeat Pro", "wireless-earbuds", "AirBeat", 4999, 6249, 40, "#f4f6fb", "30 hours", ["Bluetooth 5.3", "Environmental noise cancellation", "IPX5 water resistant", "Touch controls"], "calls gym travel gift noise-cancelling", "featured trending bestseller", "Balanced everyday earbuds with a pocketable charging case and clear calling."],
  ["AirBeat Lite", "wireless-earbuds", "AirBeat", 2499, 2999, 55, "#20263a", "20 hours", ["Bluetooth 5.3", "Low-latency mode", "Type-C charging"], "student budget gift", "new", "Lightweight earbuds that cover the essentials at a friendly price."],
  ["Volt Buds ANC", "wireless-earbuds", "Volt", 8999, 10999, 18, "#1c2b52", "36 hours", ["Active noise cancellation", "Bluetooth 5.4", "Wireless charging", "Quad mics"], "noise-cancelling calls travel office premium", "featured new", "Active noise cancellation for commutes, flights and busy offices."],
  ["BassLine Wired", "wired-earphones", "BassLine", 899, 1199, 120, "#2a2f3d", "No battery needed", ["3.5mm jack", "In-line microphone", "Tangle-resistant cable"], "budget student calls", "bestseller", "Punchy wired earphones with an in-line mic."],
  ["ClearTone Type-C", "wired-earphones", "ClearTone", 1499, 1799, 75, "#e9edf5", "No battery needed", ["USB Type-C", "Built-in DAC", "Volume controls"], "budget calls office", "new", "Digital Type-C earphones for phones without a headphone jack."],
  ["Sonic X", "headphones", "Sonic", 12999, 15499, 22, "#171a24", "50 hours", ["Active noise cancellation", "40mm drivers", "Multipoint pairing", "Foldable"], "noise-cancelling travel office premium music", "featured trending bestseller", "Flagship over-ear headphones with noise cancellation and long battery life."],
  ["Sonic Air", "headphones", "Sonic", 5499, 6999, 30, "#3a4a6b", "40 hours", ["Bluetooth 5.3", "40mm drivers", "AUX input"], "music student gift travel", "trending", "Comfortable wireless headphones for long listening sessions."],
  ["Pulse Mini", "bluetooth-speakers", "Pulse", 3499, 6399, 34, "#1e3a8a", "12 hours", ["10W output", "IPX6 water resistant", "RGB ring", "TF card slot"], "outdoor travel gift party", "trending bestseller", "A compact speaker with surprising volume and a colour ring."],
  ["Pulse Max", "bluetooth-speakers", "Pulse", 8499, 9999, 15, "#111827", "20 hours", ["30W stereo output", "Deep bass radiators", "IPX7 waterproof", "Stereo pairing"], "outdoor party premium", "featured", "Big stereo sound for gatherings, built to survive splashes."],
  ["Nova Watch", "smart-watches", "Nova", 7499, 9999, 27, "#151922", "7 days", ["1.85 inch display", "Bluetooth calling", "Heart rate and SpO2", "100+ sport modes"], "gym fitness gift calls", "featured trending", "A smart watch with calling and health tracking."],
  ["Nova Watch Fit", "smart-watches", "Nova", 4299, 5499, 4, "#7c2d3a", "10 days", ["1.47 inch display", "Step and sleep tracking", "IP68"], "gym fitness budget gift", "new", "A slim fitness-first watch with long battery life."],
  ["Raptor G7 Headset", "gaming-audio", "Raptor", 6999, 8499, 20, "#14161f", "Wired", ["7.1 virtual surround", "Detachable boom mic", "RGB lighting", "USB and 3.5mm"], "gaming pubg", "featured bestseller", "A surround gaming headset with a clear boom microphone."],
  ["Raptor Strike Buds", "gaming-audio", "Raptor", 3999, 4999, 0, "#31135c", "25 hours", ["45ms low-latency mode", "Bluetooth 5.3", "RGB case"], "gaming pubg", "new", "Low-latency earbuds made for mobile gaming."],
  ["ChargeCore 10000", "power-banks", "ChargeCore", 2999, 3599, 60, "#1d2939", "10000 mAh", ["22.5W fast charging", "USB-C in/out", "LED indicator"], "travel student budget", "bestseller", "Slim 10000 mAh power bank with fast charging."],
  ["ChargeCore 20000", "power-banks", "ChargeCore", 4999, 5999, 38, "#0f172a", "20000 mAh", ["22.5W fast charging", "Three outputs", "Digital display"], "travel outdoor", "trending", "Large capacity for trips and load-shedding days."],
  ["FlexCharge 65W Adapter", "accessories", "ChargeCore", 3299, 3999, 45, "#f1f5f9", "Mains powered", ["65W GaN", "2x USB-C, 1x USB-A", "Over-heat protection"], "office travel", "new", "One compact charger for phone, tablet and many laptops."],
  ["Braided USB-C Cable", "accessories", "ChargeCore", 599, 899, 200, "#2563eb", "Not applicable", ["100W rated", "1.5 metre", "Braided nylon"], "budget student", "", "A durable braided cable for fast charging and data."],
];

export const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function seed() {
  const now = new Date().toISOString();
  return {
    counters: { product: products.length, user: 1, order: 1000, review: 0, coupon: 2, banner: 2, faq: 0, message: 0 },
    users: [{
      id: "u1", name: "Store Admin", role: "admin", blocked: false, addresses: [], createdAt: now,
      email: (process.env.ADMIN_EMAIL || "admin@bijlibox.online").toLowerCase(), phone: "",
      password: hashPassword(process.env.ADMIN_PASSWORD || "Admin@12345"),
    }],
    categories: categories.map(([slug, name, icon, description]) => ({ slug, name, icon, description })),
    products: products.map(([name, category, brand, price, oldPrice, stock, color, battery, features, tags, flags, description], i) => ({
      id: "p" + (i + 1), slug: slugify(name), name, category, brand, price, oldPrice, stock, color, image: "",
      battery, warranty: "12 months", features, tags, flags: flags.split(" ").filter(Boolean), description, active: true, createdAt: now,
    })),
    orders: [], reviews: [], messages: [], resets: [], chatLog: [],
    coupons: [
      { id: "c1", code: "BIJLI10", type: "percent", value: 10, minSubtotal: 3000, active: true },
      { id: "c2", code: "WELCOME300", type: "flat", value: 300, minSubtotal: 2000, active: true },
    ],
    banners: [
      { id: "b1", title: "Silence the noise.", highlight: "Feel everything.", text: "Immersive audio, refined comfort and sound engineered to elevate every moment.", cta: "Discover premium audio", href: "/categories/headphones", active: true },
      { id: "b2", title: "Power that keeps up.", highlight: "Charge anywhere.", text: "Fast-charging power banks for travel, study and long days.", cta: "Shop power banks", href: "/categories/power-banks", active: true },
    ],
    faqs: [
      ["How long does delivery take?", "delivery time long days arrive shipping when", "Standard delivery takes 2–3 working days in Lahore, Karachi and Islamabad, and 3–6 working days elsewhere in Pakistan."],
      ["What are the delivery charges?", "delivery charges cost fee shipping free", "Standard delivery is Rs. 200 and free on orders of Rs. 5,000 or more. Express delivery is Rs. 450."],
      ["What is the return policy?", "return refund exchange back policy", "You can request a return within 7 days of delivery if the item is unused and in its original packaging. Refunds are processed within 5–7 working days after inspection."],
      ["How does warranty work?", "warranty claim repair broken faulty defect guarantee", "Products carry a 12 month warranty against manufacturing defects. Contact support with your order number to start a claim. Physical and water damage beyond the rating are not covered."],
      ["Which payment methods are available?", "payment pay method cod cash jazzcash easypaisa bank card", "We accept Cash on Delivery, JazzCash, Easypaisa, bank transfer and card (demo mode)."],
      ["How do I track my order?", "track tracking status where order", "Open the Track Order page and enter your order number with the phone number used at checkout, or ask me here."],
      ["Can I cancel my order?", "cancel cancellation stop order", "Signed-in customers can cancel an order from My Orders while it is still pending. After that, please contact support."],
      ["How do I use a coupon?", "coupon discount code promo offer sale", "Enter the code in your cart before checkout. Try BIJLI10 (10% off above Rs. 3,000) or WELCOME300 (Rs. 300 off above Rs. 2,000)."],
      ["Do I need an account to order?", "account register login guest signup sign", "No. You can check out as a guest. An account lets you see order history and save addresses."],
      ["How can I contact support?", "contact support phone email whatsapp human help agent location address", "Email support@bijlibox.online, call or WhatsApp +92 300 0000000, or use the Contact page. We are based in Lahore, Pakistan."],
    ].map(([question, keywords, answer], i) => ({ id: "f" + (i + 1), question, keywords, answer })),
  };
}
