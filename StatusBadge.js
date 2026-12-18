const statusClasses = {
  Aktif: "ui-status-badge--active",
  Terlambat: "ui-status-badge--late",
  Berhasil: "ui-status-badge--success",
  Dikembalikan: "ui-status-badge--returned",
};

export default function StatusBadge({ status }) {
  const className = statusClasses[status] || "ui-status-badge--neutral";

  return <span className={`ui-status-badge ${className}`}>{status}</span>;
}
