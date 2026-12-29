export function SectionTitle({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description?: string; light?: boolean }) {
  return <div className={`section-heading${light ? " section-heading-light" : ""}`}>
    <span className="eyebrow">{eyebrow}</span>
    <h2>{title}</h2>
    {description && <p>{description}</p>}
    <style>{`.section-heading-light h2{color:white}.section-heading-light p{color:#c7d5dd}.section-heading-light .eyebrow{color:#66d0c4}.section-heading-light .eyebrow::before{background:#66d0c4}`}</style>
  </div>;
}
