export default function Info({ title, intro, sections }) {
  return (
    <article className="wrap max-w-3xl! py-10">
      <h1 className="h-page">{title}</h1>{intro && <p className="mt-3 text-muted">{intro}</p>}
      {sections.map(([h, body]) => <section key={h} className="card mt-4 p-5"><h2 className="mb-1 text-lg font-bold">{h}</h2><p className="text-sm">{body}</p></section>)}
    </article>
  );
}
