// Shared structure for pages that are not built yet:
// description, optional content (cards, charts) and planned sections.
export default function PagePlaceholder({ description, sections, children }) {
  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-sm text-slate-400">{description}</p>
      {children}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <section key={section.title} className="rounded-xl border border-dashed border-white/15 p-5">
            <h2 className="font-medium">{section.title}</h2>
            <p className="mt-2 text-sm text-slate-400">{section.text}</p>
            <p className="mt-4 text-xs text-slate-500">Planned — not yet implemented</p>
          </section>
        ))}
      </div>
    </div>
  );
}
