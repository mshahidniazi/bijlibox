"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "./AuthForms";
import { send } from "./api";

export default function AccountForms({ user }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const run = async (data, form) => {
    try { await send("/api/account", "PATCH", data); setMsg("Saved."); if (data.action !== "profile") form?.reset(); router.refresh(); }
    catch (x) { setMsg(x.message); }
  };
  const submit = (action) => (e) => { e.preventDefault(); run({ action, ...Object.fromEntries(new FormData(e.currentTarget)) }, e.currentTarget); };
  return (
    <>
      {msg && <p role="status" className="mb-4 rounded-xl bg-brand/10 p-3 text-sm text-brand">{msg}</p>}
      <div className="grid gap-5 lg:grid-cols-3">
        <form onSubmit={submit("profile")} className="card grid h-fit gap-3 p-5"><h2 className="font-bold">Personal details</h2>
          <Field label="Full name" name="name" defaultValue={user.name} /><Field label="Email" value={user.email} disabled /><Field label="Phone" name="phone" defaultValue={user.phone} required={false} />
          <button className="btn-primary">Save</button></form>
        <div className="card h-fit p-5"><h2 className="font-bold">Saved addresses</h2>
          <ul className="my-3 space-y-2 text-sm">{user.addresses.map((a) => <li key={a.id} className="rounded-xl border border-line p-3"><b>{a.label}</b><br />{a.address}, {a.city}<button className="ml-2 text-red-600" onClick={() => run({ action: "removeAddress", id: a.id })}>Remove</button></li>)}</ul>
          <form onSubmit={submit("addAddress")} className="grid gap-3"><Field label="Label" name="label" placeholder="Home" required={false} /><Field label="Address" name="address" /><Field label="City" name="city" /><button className="btn-outline">Add address</button></form></div>
        <form onSubmit={submit("password")} className="card grid h-fit gap-3 p-5"><h2 className="font-bold">Account settings</h2>
          <Field label="Current password" name="current" type="password" /><Field label="New password" name="password" type="password" minLength={8} />
          <button className="btn-outline">Change password</button></form>
      </div>
    </>
  );
}
