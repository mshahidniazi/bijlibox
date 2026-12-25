"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "../api";

// One reusable table + form, driven by field and column definitions.
export default function Crud({ resource, rows, columns, fields, idKey = "id", noun }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [image, setImage] = useState("");

  const open = (row) => { setError(""); setImage(row.image || ""); setEditing(row); };
  async function save(e) {
    e.preventDefault(); setError("");
    const form = new FormData(e.currentTarget);
    const data = {};
    for (const f of fields) data[f.name] = f.type === "checkbox" ? form.has(f.name) : f.type === "multi" ? form.getAll(f.name) : f.type === "image" ? image : form.get(f.name);
    const isNew = !editing[idKey];
    try {
      await send(`/api/admin/${resource}`, isNew ? "POST" : "PATCH", isNew ? data : { ...data, [idKey]: editing[idKey] });
      setEditing(null); router.refresh();
    } catch (x) { setError(x.message); }
  }
  async function remove(row) {
    if (!confirm("Delete this record?")) return;
    try { await send(`/api/admin/${resource}`, "DELETE", { id: row[idKey] }); setError(""); router.refresh(); } catch (x) { setError(x.message); }
  }
  async function upload(file) {
    if (!file) return;
    const body = new FormData(); body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    const json = await res.json();
    if (res.ok) setImage(json.url); else setError(json.error);
  }
  const shown = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2"><input className="input max-w-xs" placeholder="Search..." aria-label="Search records" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="btn-primary ml-auto" onClick={() => open({})}>+ Add {noun}</button></div>
      {error && !editing && <p role="alert" className="mb-3 text-sm text-red-600">{error}</p>}
      {editing && (
        <form key={editing[idKey] || "new"} onSubmit={save} className="card mb-4 grid gap-3 p-5 sm:grid-cols-2">
          <h2 className="font-bold sm:col-span-2">{editing[idKey] ? "Edit" : "Add"} {noun}</h2>
          {fields.map((f) => {
            const value = editing[f.name] ?? f.default ?? "";
            return (
              <label key={f.name} className={f.wide ? "sm:col-span-2" : ""}><span className="label">{f.label}</span>
                {f.type === "select" ? <select name={f.name} defaultValue={value} className="input">{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  : f.type === "textarea" ? <textarea name={f.name} defaultValue={value} className="input" rows={3} />
                  : f.type === "checkbox" ? <input type="checkbox" name={f.name} defaultChecked={value === "" ? true : value} className="size-5" />
                  : f.type === "multi" ? <span className="flex flex-wrap gap-3">{f.options.map((o) => <span key={o} className="flex items-center gap-1 text-sm capitalize"><input type="checkbox" name={f.name} value={o} defaultChecked={(value || []).includes(o)} />{o}</span>)}</span>
                  : f.type === "image" ? <span className="flex items-center gap-3">{image && <img src={image} alt="" className="size-12 object-contain" />}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files[0])} className="text-sm" />{image && <button type="button" className="text-sm text-red-600" onClick={() => setImage("")}>Remove</button>}</span>
                  : <input name={f.name} type={f.type || "text"} defaultValue={Array.isArray(value) ? value.join(", ") : value} className="input" />}
              </label>
            );
          })}
          {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          <div className="flex gap-2 sm:col-span-2"><button className="btn-primary">Save</button><button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button></div>
        </form>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-muted"><tr>{columns.map(([, l]) => <th key={l} className="p-3">{l}</th>)}<th className="p-3">Actions</th></tr></thead>
          <tbody>{shown.map((r) => (
            <tr key={r[idKey]} className="border-t border-line">
              {columns.map(([k, l]) => <td key={l} className="max-w-72 truncate p-3">{typeof r[k] === "boolean" ? (r[k] ? "Yes" : "No") : r[k]}</td>)}
              <td className="whitespace-nowrap p-3"><button className="mr-3 text-brand" onClick={() => open(r)}>Edit</button><button className="text-red-600" onClick={() => remove(r)}>Delete</button></td>
            </tr>
          ))}</tbody>
        </table>
        {!shown.length && <p className="p-6 text-center text-muted">No records.</p>}
      </div>
    </div>
  );
}
