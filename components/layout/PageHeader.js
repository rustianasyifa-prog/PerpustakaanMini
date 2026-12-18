export default function PageHeader({ eyebrow, title, description, meta, action }) {
  return (
    <section className="page-heading" aria-labelledby="page-title">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 id="page-title">{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {(meta || action) && (
        <div className="page-heading__actions">
          {meta && <div className="date-chip">{meta}</div>}
          {action}
        </div>
      )}
    </section>
  );
}
