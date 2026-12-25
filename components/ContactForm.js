"use client";
import { useState } from "react";
import { Field } from "./AuthForms";
import { send } from "./api";
export default function ContactForm() {
  const [msg, setMsg] = useState("");
  return (
    <form className="card grid gap-3 p-5" onSubmit={async (e) => {
      e.preventDefault(); const form = e.currentTarget;
      try { setMsg((await send("/api/contact", "POST", Object.fromEntries(new FormData(form)))).message); form.reset(); } catch (x) { setMsg(x.message); }
    }}>
      <Field label="Name" name="name" /><Field label="Email" name="email" type="email" /><Field label="Phone (optional)" name="phone" required={false} />
      <label><span className="label">Message</span><textarea name="message" required rows={4} maxLength={1000} className="input" /></label>
      <button className="btn-primary">Send message</button>{msg && <p role="status" className="text-sm text-brand">{msg}</p>}
    </form>
  );
}
