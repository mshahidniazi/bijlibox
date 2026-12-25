const P = {
  heart: "M12 20s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.400-8 11-8 11z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 3.6-6 8-6s8 2 8 6",
  cart: "M3 4h2l2.4 11h10.200L20 7H6M9 20h.01M17 20h.01",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 5 5",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  send: "M4 12h15M13 6l6 6-6 6",
  chat: "M4 5h16v11H9l-5 4z",
  check: "M5 12.500 10 17l9-10",
  shield: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zm-3 9 2 2 4-4",
  truck: "M3 6h11v10H3zm11 4h4l3 3v3h-7M7 19h.01M17 19h.01",
  support: "M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v5H4zm13 0h3v5h-3z",
  undo: "M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10",
};
export default function Icon({ name, className = "size-5", filled }) {
  return <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={name === "cart" ? 1.8 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
}
