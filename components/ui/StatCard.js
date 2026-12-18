import Icon from "./Icon";

export default function StatCard({ icon, label, value = "—", note }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-icon">
          <Icon name={icon} />
        </span>
        <span className="stat-placeholder" aria-label={value === "—" ? "Belum tersedia" : undefined}>
          {value}
        </span>
      </div>
      <p className="stat-label">{label}</p>
      <p className="stat-note">{note || "Menunggu data tersedia"}</p>
    </article>
  );
}
