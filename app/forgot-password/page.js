"use client";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/AuthForms";
import { send } from "@/components/api";

export default function Forgot() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (step === 1) {
        const r = await send("/api/auth/forgot", "POST", data);
        setEmail(data.email); setStep(2); setMsg(r.message + (r.demoCode ? ` Demo code: ${r.demoCode}` : " Check the server console in this demo."));
      } else {
        const r = await send("/api/auth/reset", "POST", { ...data, email });
        setStep(3); setMsg(r.message);
      }
    } catch (x) { setMsg(x.message); }
  }
  return (
    <div className="wrap max-w-md! py-12">
      <form onSubmit={submit} className="card grid gap-4 p-6">
        <h1 className="text-2xl font-bold">Reset password</h1>
        {step === 1 && <Field key="email" label="Email" name="email" type="email" />}
        {step === 2 && <><Field key="code" label="6-digit code" name="code" inputMode="numeric" maxLength={6} /><Field label="New password" name="password" type="password" minLength={8} /></>}
        {msg && <p role="status" className="text-sm text-brand">{msg}</p>}
        {step < 3 ? <button className="btn-primary">{step === 1 ? "Send code" : "Update password"}</button> : <Link href="/login" className="btn-primary">Sign in</Link>}
      </form>
    </div>
  );
}
