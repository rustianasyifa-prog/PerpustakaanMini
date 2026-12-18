export default function EmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}) {
  return (
    <div className={`empty-state ${className}`.trim()}>
      {icon && <span className="empty-state-icon">{icon}</span>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div className="ui-empty-state__action">{action}</div>}
    </div>
  );
}
