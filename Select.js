"use client";

import { useId } from "react";

export default function Select({
  id,
  label,
  hint,
  error,
  className = "",
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const hintId = hint ? `${selectId}-hint` : null;
  const errorId = error ? `${selectId}-error` : null;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="ui-field">
      {label && (
        <label className="ui-field__label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <select
        {...props}
        id={selectId}
        className={`ui-input ${className}`.trim()}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
      >
        {children}
      </select>
      {hint && (
        <span className="ui-field__hint" id={hintId}>
          {hint}
        </span>
      )}
      {error && (
        <span className="ui-field__error" id={errorId}>
          {error}
        </span>
      )}
    </div>
  );
}
