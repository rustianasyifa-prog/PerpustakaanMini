export default function FeedbackMessage({ type = "error", children }) {
  const isError = type === "error";
  const role = isError ? "alert" : "status";

  return (
    <div className={`ui-feedback ui-feedback--${type}`} role={role} aria-live={isError ? "assertive" : "polite"}>
      {children}
    </div>
  );
}
