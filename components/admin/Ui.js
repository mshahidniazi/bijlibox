export function Table({ head, rows, empty = "Nothing here yet." }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-muted"><tr>{head.map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="p-3 align-top">{c}</td>)}</tr>)}</tbody>
      </table>
      {!rows.length && <p className="p-6 text-center text-muted">{empty}</p>}
    </div>
  );
}
export function Stat({ label, value }) {
  return <div className="card p-4"><p className="text-xs text-muted">{label}</p><p className="font-display text-2xl font-bold text-navy">{value}</p></div>;
}
export function Bars({ title, data, format = (v) => v }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <div className="card p-5"><h2 className="mb-3 font-bold">{title}</h2>
      {!data.length && <p className="text-sm text-muted">No data yet.</p>}
      {data.map(([label, v]) => <div key={label} className="mb-2 text-xs"><p className="flex justify-between gap-2"><span>{label}</span><b>{format(v)}</b></p><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-linear-to-r from-brand to-cyan" style={{ width: `${(v / max) * 100}%` }} /></div></div>)}
    </div>
  );
}
