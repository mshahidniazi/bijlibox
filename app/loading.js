export default function Loading() {
  return <div className="wrap grid grid-cols-2 gap-5 py-10 md:grid-cols-4" aria-label="Loading">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-64" />)}</div>;
}
