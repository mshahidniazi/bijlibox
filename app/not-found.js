import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-24 text-center"><h1 className="h-page">Page not found</h1><p className="mt-3 text-muted">The page you're looking for doesn't exist.</p><Link href="/shop" className="btn-primary mt-6">Browse products</Link></div>;
}
