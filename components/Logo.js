export default function Logo({ light = false, tagline = true }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 48 48" className="size-10 shrink-0" aria-hidden="true">
        <defs><linearGradient id="bb-logo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2563eb" /><stop offset="1" stopColor="#06b6d4" /></linearGradient></defs>
        <rect width="48" height="48" rx="12" fill="url(#bb-logo)" />
        <path d="M24 7l15 8.5v17L24 41 9 32.500v-17z" fill="#ffffff18" stroke="#ffffff88" strokeWidth="1.500" />
        <path d="M27 11L15 27h8l-2 11 12-17h-8z" fill="#fff" />
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>Bijli<span className="text-brand">Box</span></span>
        {tagline && <span className={`mt-1 hidden text-[10px] sm:block ${light ? "text-slate-300" : "text-muted"}`}>Discover Technology. Experience More.</span>}
      </span>
    </span>
  );
}
