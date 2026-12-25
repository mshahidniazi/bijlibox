// Product illustrations drawn in SVG, so the store needs no image files. Admins can upload real photos.
export default function Art({ icon = "accessory", color = "#1d2939", image, alt = "", className = "" }) {
  if (image) return <img src={image} alt={alt} className={`object-contain ${className}`} />;
  const id = "g" + icon + color.replace("#", "");
  const fill = `url(#${id})`;
  const dark = "#111827", glow = "#22d3ee";
  const shapes = {
    earbuds: <><rect x="55" y="95" width="90" height="72" rx="32" fill={fill} /><path d="M58 122h84" stroke="#00000033" strokeWidth="3" /><circle cx="100" cy="142" r="3" fill={glow} /><g fill={fill}><circle cx="72" cy="52" r="19" /><rect x="72" y="52" width="14" height="48" rx="7" /><circle cx="128" cy="52" r="19" /><rect x="114" y="52" width="14" height="48" rx="7" /></g><circle cx="68" cy="48" r="7" fill={dark} opacity=".7" /><circle cx="132" cy="48" r="7" fill={dark} opacity=".7" /></>,
    wired: <><g stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"><path d="M62 62C55 120 100 105 100 140v35" /><path d="M138 62c7 58-38 43-38 78" /></g><circle cx="62" cy="50" r="20" fill={fill} /><circle cx="138" cy="50" r="20" fill={fill} /><circle cx="62" cy="50" r="7" fill={glow} /><circle cx="138" cy="50" r="7" fill={glow} /><rect x="93" y="120" width="14" height="28" rx="5" fill={dark} /></>,
    headphones: <><path d="M40 118C35 25 165 25 160 118" stroke={fill} strokeWidth="18" fill="none" strokeLinecap="round" /><rect x="26" y="96" width="46" height="72" rx="22" fill={fill} /><rect x="128" y="96" width="46" height="72" rx="22" fill={fill} /><ellipse cx="49" cy="132" rx="11" ry="23" fill="none" stroke={glow} strokeWidth="3" /><ellipse cx="151" cy="132" rx="11" ry="23" fill="none" stroke={glow} strokeWidth="3" /></>,
    speaker: <><rect x="22" y="62" width="156" height="84" rx="42" fill={fill} /><ellipse cx="62" cy="104" rx="28" ry="34" fill={dark} /><ellipse cx="62" cy="104" rx="28" ry="34" fill="none" stroke={glow} strokeWidth="4" /><g fill="#ffffff55">{[105, 120, 135, 150].map((x) => [86, 104, 122].map((y) => <circle key={x + "-" + y} cx={x} cy={y} r="3" />))}</g></>,
    watch: <><rect x="72" y="15" width="56" height="170" rx="20" fill={fill} opacity=".85" /><rect x="52" y="52" width="96" height="96" rx="28" fill={fill} stroke="#94a3b8" strokeWidth="3" /><rect x="63" y="63" width="74" height="74" rx="18" fill={dark} /><circle cx="100" cy="100" r="26" fill="none" stroke={glow} strokeWidth="5" strokeDasharray="120 45" /><path d="M100 84v16l11 8" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /></>,
    gaming: <><path d="M42 115C35 22 165 22 158 115" stroke={fill} strokeWidth="16" fill="none" /><rect x="28" y="90" width="44" height="74" rx="16" fill={fill} /><rect x="128" y="90" width="44" height="74" rx="16" fill={fill} /><rect x="38" y="104" width="7" height="46" rx="3" fill="#ef4444" /><rect x="155" y="104" width="7" height="46" rx="3" fill={glow} /><path d="M50 162q5 24 45 20" stroke={dark} strokeWidth="6" fill="none" /><rect x="90" y="175" width="24" height="13" rx="6" fill={dark} /></>,
    powerbank: <><rect x="60" y="22" width="80" height="156" rx="18" fill={fill} transform="rotate(8 100 100)" /><g transform="rotate(8 100 100)"><path d="M108 68l-22 36h16l-8 30 24-40h-16z" fill={glow} />{[80, 93, 106, 119].map((x) => <circle key={x} cx={x} cy="155" r="3.5" fill={glow} />)}</g></>,
    accessory: <><rect x="62" y="55" width="76" height="80" rx="16" fill={fill} /><rect x="80" y="28" width="10" height="30" rx="4" fill="#94a3b8" /><rect x="110" y="28" width="10" height="30" rx="4" fill="#94a3b8" /><path d="M100 135v15q0 28 35 22t30-30" stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" /><circle cx="100" cy="95" r="9" fill={glow} /></>,
  };
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={alt || icon}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={color} /><stop offset=".45" stopColor={color} /><stop offset="1" stopColor="#0b1020" stopOpacity={color.startsWith("#f") || color.startsWith("#e") ? 0.25 : 1} /></linearGradient></defs>
      <ellipse cx="100" cy="190" rx="60" ry="6" fill="#0b102022" />
      {shapes[icon] || shapes.accessory}
    </svg>
  );
}
