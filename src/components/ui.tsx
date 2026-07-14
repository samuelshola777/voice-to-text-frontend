"use client";

import { LoaderCircle, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export function Spinner({ size = "normal" }: { size?: "small" | "normal" }) {
  return <LoaderCircle className={`spinner ${size === "small" ? "spinner-small" : ""}`} aria-hidden="true" />;
}

export function FullPageLoader({ label }: { label: string }) {
  return (
    <div className="full-page-loader" role="status">
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

export function InlineAlert({ children }: { children: ReactNode }) {
  return <div className="alert alert-error" role="alert">{children}</div>;
}

interface ModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  actions: ReactNode;
}

export function Modal({ open, title, children, onClose, actions }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><X /></button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">{actions}</div>
      </section>
    </div>
  );
}
