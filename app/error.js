"use client";
export default function Error({ reset }) {
  return <div className="wrap py-24 text-center"><h1 className="h-page">Something went wrong</h1><button onClick={reset} className="btn-primary mt-6">Try again</button></div>;
}
