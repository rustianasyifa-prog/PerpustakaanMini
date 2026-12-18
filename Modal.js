"use client";

import { useEffect, useId, useRef } from "react";
import Button from "./Button";

export default function Modal({ open, title, onClose, children, className = "" }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={`ui-modal ${className}`.trim()}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="ui-modal__content">
        <header className="ui-modal__header">
          <h2 id={titleId}>{title}</h2>
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
        </header>
        <div className="ui-modal__body">{children}</div>
      </div>
    </dialog>
  );
}
