"use client";
import { send } from "./api";
export default function Logout() {
  return <button className="btn-outline btn-sm ml-auto" onClick={async () => { await send("/api/auth/logout"); location.assign("/"); }}>Sign out</button>;
}
