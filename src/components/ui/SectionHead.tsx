// Shared eyebrow + title block used by the lower sections.
export function SectionHead({ eyebrow, id, children, sub }: { eyebrow: string; id: string; children: React.ReactNode; sub?: string }) {
  return (
    <div className="section__head">
      <p className="eyebrow"><span className="eyebrow__star">✦</span> <span className="eyebrow__line" /> {eyebrow}</p>
      <h2 id={id} className="section__title">{children}</h2>
      {sub && <p className="muted section__sub">{sub}</p>}
    </div>
  );
}
