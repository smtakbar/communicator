import { ComponentChildren } from 'preact';

interface ModalProps {
  open: boolean;
  title: string;
  onClose?: () => void;
  children: ComponentChildren;
}

export function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) return null;

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div class="modal-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <h2 style="font-size:1.125rem;font-weight:700;">{title}</h2>
          {onClose && (
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              aria-label="Close dialog"
              onClick={onClose}
            >
              ✕
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
