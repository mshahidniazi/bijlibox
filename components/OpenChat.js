"use client";
export default function OpenChat({ className = "btn-primary", children }) {
  return <button className={className} onClick={() => window.dispatchEvent(new Event("bb:chat"))}>{children}</button>;
}
