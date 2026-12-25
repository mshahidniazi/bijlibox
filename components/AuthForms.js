"use client";
import Link from "next/link";
import { useState } from "react";
import { send } from "./api";

export function Field({ label, ...props }) {
  return <label className="block"><span className="label">{label}</span><input className="input" required {...props} /></label>;
}

// Only allow redirects to pages on this site.
const nextPage = () => { const n = new URLSearchParams(location.search).get("next"); return n && /^\/(?![\/\\])/.test(n) ? n : null; };

export default function AuthForm({ mode }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const { user } = await send(`/api/auth/${mode}`, "POST", data);
      location.assign(nextPage() || (user.role === "admin" ? "/admin" : "/account"));
    } catch (x) { setError(x.message); setBusy(false); }
  }
  const register = mode === "register";
  return (
    <div className="wrap max-w-md! py-12">
      <form onSubmit={submit} className="card grid gap-4 p-6">
        <h1 className="text-2xl font-bold">{register ? "Create account" : "Sign in"}</h1>
        {register && <><Field label="Full name" name="name" autoComplete="name" /><Field label="Phone number" name="phone" type="tel" placeholder="03001234567" autoComplete="tel" /></>}
        <Field label="Email" name="email" type="email" autoComplete="email" />
        <Field label="Password" name="password" type="password" minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"} />
        {!register && <div className="flex justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" name="remember" /> Remember me</label><Link href="/forgot-password" className="text-brand">Forgot password?</Link></div>}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary" disabled={busy}>{busy ? "Please wait..." : register ? "Create account" : "Sign in"}</button>
        <p className="text-center text-sm text-muted">{register ? <>Already registered? <Link href="/login" className="text-brand">Sign in</Link></> : <>New here? <Link href="/register" className="text-brand">Create an account</Link></>}</p>
      </form>
    </div>
  );
}
