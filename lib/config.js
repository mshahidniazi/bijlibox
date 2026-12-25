// Edit your business details here — pages and the chatbot both use these values.
export const SITE = {
  name: "BijliBox",
  domain: "bijlibox.online",
  tagline: "Discover Technology. Experience More.",
  email: "support@bijlibox.online",
  phone: "+92 300 0000000",
  whatsapp: "923000000000",
  location: "Lahore, Pakistan",
  author: "Muhammad Shahid",
  freeShippingFrom: 5000,
  shippingStandard: 200,
  shippingExpress: 450,
};

export const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered"];
export const PAYMENT_STATUSES = ["unpaid", "awaiting verification", "paid", "refunded"];
export const PAYMENT_METHODS = [
  { id: "cod", label: "Cash on Delivery", note: "Pay the rider when your parcel arrives." },
  { id: "jazzcash", label: "JazzCash", note: "Send to 0300-0000000 (demo) and enter the transaction ID." },
  { id: "easypaisa", label: "Easypaisa", note: "Send to 0300-0000000 (demo) and enter the transaction ID." },
  { id: "bank", label: "Bank Transfer", note: "Demo Bank · Account title BijliBox. Enter the transaction reference." },
  { id: "card", label: "Debit / Credit Card (demo)", note: "Simulated gateway: no card details are collected and no money moves." },
];

export const money = (n) => "Rs. " + Math.round(Number(n) || 0).toLocaleString("en-US");
export const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Karachi" });
